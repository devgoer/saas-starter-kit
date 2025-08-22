import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import * as z from 'zod';

import { authOptions } from '../auth/[...nextauth]';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

const createIdeaSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(1000),
  problemStatement: z.string().min(10),
  solutionDescription: z.string().min(10),
  targetMarket: z.string().min(10),
  valueProposition: z.string().min(10),
  businessModel: z.string().optional(),
  revenueStreams: z.string().optional(),
  keyMetrics: z.string().optional(),
  industry: z.enum(['TECHNOLOGY', 'HEALTHCARE', 'FINTECH', 'ECOMMERCE', 'EDUCATION', 'ENTERPRISE', 'CONSUMER', 'SAAS', 'MARKETPLACE', 'OTHER']),
  stage: z.enum(['CONCEPT', 'VALIDATION', 'PROTOTYPE', 'MVP', 'GROWTH']),
  teamId: z.string(),
  tags: z.string().optional(),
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

// Get ideas for a team
async function handleGET(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getSession(req, res);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { teamId } = req.query;

    if (!teamId || typeof teamId !== 'string') {
      return res.status(400).json({ error: 'Team ID is required' });
    }

    // Check if user is a member of the team
    const teamMember = await prisma.teamMember.findFirst({
      where: {
        teamId: teamId,
        userId: session.user.id,
      },
    });

    if (!teamMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const ideas = await prisma.startupIdea.findMany({
      where: {
        teamId: teamId,
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        validations: {
          select: {
            id: true,
            name: true,
            status: true,
            score: true,
          },
        },
        experiments: {
          select: {
            id: true,
            name: true,
            type: true,
            status: true,
          },
        },
        feedbacks: {
          select: {
            id: true,
            type: true,
            rating: true,
          },
        },
        _count: {
          select: {
            validations: true,
            experiments: true,
            feedbacks: true,
            collaborators: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json(ideas);
  } catch (error) {
    console.error('Get ideas error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Create a new idea
async function handlePOST(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getSession(req, res);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const validatedData = createIdeaSchema.parse(req.body);

    // Check if user is a member of the team
    const teamMember = await prisma.teamMember.findFirst({
      where: {
        teamId: validatedData.teamId,
        userId: session.user.id,
      },
    });

    if (!teamMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Process tags
    const tags = validatedData.tags 
      ? validatedData.tags.split(',').map(tag => tag.trim()).filter(Boolean)
      : [];

    const idea = await prisma.startupIdea.create({
      data: {
        title: validatedData.title,
        description: validatedData.description,
        problemStatement: validatedData.problemStatement,
        solutionDescription: validatedData.solutionDescription,
        targetMarket: validatedData.targetMarket,
        valueProposition: validatedData.valueProposition,
        businessModel: validatedData.businessModel || null,
        revenueStreams: validatedData.revenueStreams || null,
        keyMetrics: validatedData.keyMetrics || null,
        industry: validatedData.industry,
        stage: validatedData.stage,
        tags: tags,
        teamId: validatedData.teamId,
        createdBy: session.user.id,
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    res.status(201).json(idea);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: error.errors 
      });
    }

    console.error('Create idea error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}