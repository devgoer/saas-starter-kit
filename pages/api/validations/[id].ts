import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';

import { authOptions } from '../auth/[...nextauth]';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { method } = req;

  switch (method) {
    case 'GET':
      return handleGET(req, res);
    case 'PUT':
      return handlePUT(req, res);
    case 'DELETE':
      return handleDELETE(req, res);
    default:
      res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
      res.status(405).json({ error: `Method ${method} Not Allowed` });
  }
}

// Get a specific validation
async function handleGET(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getSession(req, res);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Validation ID is required' });
    }

    const validation = await prisma.validation.findFirst({
      where: {
        id: id,
        idea: {
          team: {
            members: {
              some: {
                userId: session.user.id,
              },
            },
          },
        },
      },
      include: {
        idea: {
          select: {
            id: true,
            title: true,
            team: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
      },
    });

    if (!validation) {
      return res.status(404).json({ error: 'Validation not found' });
    }

    res.status(200).json(validation);
  } catch (error) {
    console.error('Get validation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Update a validation
async function handlePUT(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getSession(req, res);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Validation ID is required' });
    }

    // Check if the validation exists and user has access
    const existingValidation = await prisma.validation.findFirst({
      where: {
        id: id,
        idea: {
          team: {
            members: {
              some: {
                userId: session.user.id,
              },
            },
          },
        },
      },
      include: {
        idea: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!existingValidation) {
      return res.status(404).json({ error: 'Validation not found or access denied' });
    }

    // Update the validation
    const updatedValidation = await prisma.validation.update({
      where: {
        id: id,
      },
      data: {
        ...req.body,
        updatedAt: new Date(),
      },
      include: {
        idea: {
          select: {
            id: true,
            title: true,
            team: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
      },
    });

    res.status(200).json(updatedValidation);
  } catch (error) {
    console.error('Update validation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Delete a validation
async function handleDELETE(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getSession(req, res);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Validation ID is required' });
    }

    // Check if the validation exists and user has access (admin/owner only for deletion)
    const existingValidation = await prisma.validation.findFirst({
      where: {
        id: id,
        idea: {
          team: {
            members: {
              some: {
                userId: session.user.id,
                role: {
                  in: ['OWNER', 'ADMIN'],
                },
              },
            },
          },
        },
      },
    });

    if (!existingValidation) {
      return res.status(404).json({ error: 'Validation not found or access denied' });
    }

    await prisma.validation.delete({
      where: {
        id: id,
      },
    });

    res.status(200).json({ message: 'Validation deleted successfully' });
  } catch (error) {
    console.error('Delete validation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}