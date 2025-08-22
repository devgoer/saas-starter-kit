import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import * as z from 'zod';

import { authOptions } from '../auth/[...nextauth]';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

const createValidationSchema = z.object({
  ideaId: z.string(),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  type: z.string().optional(),
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { method } = req;

  switch (method) {
    case 'GET':
      return handleGET(req, res);
    case 'POST':
      return handlePOST(req, res);
    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).json({ error: `Method ${method} Not Allowed` });
  }
}

// Get validations for an idea
async function handleGET(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getSession(req, res);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { ideaId } = req.query;

    if (!ideaId || typeof ideaId !== 'string') {
      return res.status(400).json({ error: 'Idea ID is required' });
    }

    // Check if user has access to the idea
    const idea = await prisma.startupIdea.findFirst({
      where: {
        id: ideaId,
        team: {
          members: {
            some: {
              userId: session.user.id,
            },
          },
        },
      },
    });

    if (!idea) {
      return res.status(404).json({ error: 'Idea not found or access denied' });
    }

    const validations = await prisma.validation.findMany({
      where: {
        ideaId: ideaId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json(validations);
  } catch (error) {
    console.error('Get validations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Create a new validation
async function handlePOST(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getSession(req, res);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const validatedData = createValidationSchema.parse(req.body);

    // Check if user has access to the idea
    const idea = await prisma.startupIdea.findFirst({
      where: {
        id: validatedData.ideaId,
        team: {
          members: {
            some: {
              userId: session.user.id,
            },
          },
        },
      },
      include: {
        team: true,
      },
    });

    if (!idea) {
      return res.status(404).json({ error: 'Idea not found or access denied' });
    }

    // Check if a validation with the same name already exists for this idea
    const existingValidation = await prisma.validation.findFirst({
      where: {
        ideaId: validatedData.ideaId,
        name: validatedData.name,
      },
    });

    if (existingValidation) {
      return res.status(400).json({ error: 'A validation with this name already exists for this idea' });
    }

    // Initialize validation framework data based on type
    let initialData = {};
    
    switch (validatedData.type) {
      case 'problem-solution-fit':
        initialData = {
          problemValidation: {
            steps: [
              { id: '1', name: 'Define the problem clearly', completed: false, notes: '' },
              { id: '2', name: 'Identify your target customers', completed: false, notes: '' },
              { id: '3', name: 'Conduct customer interviews', completed: false, notes: '' },
              { id: '4', name: 'Validate problem urgency', completed: false, notes: '' },
              { id: '5', name: 'Test initial solution concept', completed: false, notes: '' },
            ],
            questions: [
              'What specific problem are you solving?',
              'Who experiences this problem most acutely?',
              'How are people currently solving this problem?',
              'How urgent is this problem for your target customers?',
              'Would customers pay to solve this problem?',
            ],
          },
        };
        break;
        
      case 'market-size-analysis':
        initialData = {
          marketSize: {
            tam: null, // Total Addressable Market
            sam: null, // Serviceable Addressable Market  
            som: null, // Serviceable Obtainable Market
            growthRate: null,
            marketSegments: [],
            assumptions: [],
          },
        };
        break;
        
      case 'competitive-analysis':
        initialData = {
          competitorAnalysis: {
            directCompetitors: [],
            indirectCompetitors: [],
            competitorMatrix: {},
            differentiationFactors: [],
            swotAnalysis: {
              strengths: [],
              weaknesses: [],
              opportunities: [],
              threats: [],
            },
          },
        };
        break;
        
      case 'customer-discovery':
        initialData = {
          targetCustomers: {
            personas: [],
            interviewQuestions: [],
            interviewResults: [],
            insights: [],
            painPoints: [],
            behaviorPatterns: [],
          },
        };
        break;
        
      case 'mvp-validation':
        initialData = {
          solutionValidation: {
            mvpFeatures: [],
            userTestResults: [],
            usageMetrics: {},
            feedbackSummary: [],
            iterationHistory: [],
          },
        };
        break;
        
      case 'business-model-validation':
        initialData = {
          revenueModel: {
            revenueStreams: [],
            pricingStrategy: {},
            unitEconomics: {},
            financialProjections: {},
            paymentWillingness: {},
          },
        };
        break;
        
      default:
        initialData = {
          customValidation: {
            framework: validatedData.type || 'custom',
            steps: [],
            data: {},
          },
        };
    }

    const validation = await prisma.validation.create({
      data: {
        ideaId: validatedData.ideaId,
        name: validatedData.name,
        description: validatedData.description || null,
        status: 'NOT_STARTED',
        ...initialData,
      },
    });

    res.status(201).json(validation);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: error.errors 
      });
    }

    console.error('Create validation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}