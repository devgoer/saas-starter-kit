import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import * as z from 'zod';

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

// Get a specific idea
async function handleGET(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getSession(req, res);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id, teamId } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Idea ID is required' });
    }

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

    const idea = await prisma.startupIdea.findFirst({
      where: {
        id: id,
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
        team: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        validations: {
          select: {
            id: true,
            name: true,
            status: true,
            score: true,
            updatedAt: true,
          },
          orderBy: {
            updatedAt: 'desc',
          },
        },
        experiments: {
          select: {
            id: true,
            name: true,
            type: true,
            status: true,
            updatedAt: true,
          },
          orderBy: {
            updatedAt: 'desc',
          },
        },
        feedbacks: {
          select: {
            id: true,
            type: true,
            title: true,
            content: true,
            rating: true,
            createdAt: true,
            provider: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
        collaborators: {
          select: {
            id: true,
            role: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
              },
            },
          },
        },
      },
    });

    if (!idea) {
      return res.status(404).json({ error: 'Idea not found' });
    }

    res.status(200).json(idea);
  } catch (error) {
    console.error('Get idea error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Update an idea
async function handlePUT(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getSession(req, res);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Idea ID is required' });
    }

    // First check if the idea exists and user has access
    const existingIdea = await prisma.startupIdea.findFirst({
      where: {
        id: id,
      },
      include: {
        team: {
          include: {
            members: {
              where: {
                userId: session.user.id,
              },
            },
          },
        },
      },
    });

    if (!existingIdea || existingIdea.team.members.length === 0) {
      return res.status(404).json({ error: 'Idea not found or access denied' });
    }

    // Process tags if provided
    let tags = existingIdea.tags;
    if (req.body.tags && typeof req.body.tags === 'string') {
      tags = req.body.tags.split(',').map((tag: string) => tag.trim()).filter(Boolean);
    }

    const updatedIdea = await prisma.startupIdea.update({
      where: {
        id: id,
      },
      data: {
        ...req.body,
        tags: tags,
        updatedAt: new Date(),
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

    res.status(200).json(updatedIdea);
  } catch (error) {
    console.error('Update idea error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Delete an idea
async function handleDELETE(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getSession(req, res);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Idea ID is required' });
    }

    // Check if the idea exists and user is the creator or has appropriate permissions
    const existingIdea = await prisma.startupIdea.findFirst({
      where: {
        id: id,
      },
      include: {
        team: {
          include: {
            members: {
              where: {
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

    if (!existingIdea) {
      return res.status(404).json({ error: 'Idea not found' });
    }

    // Check if user is the creator or has admin/owner role
    const isCreator = existingIdea.createdBy === session.user.id;
    const hasAdminAccess = existingIdea.team.members.length > 0;

    if (!isCreator && !hasAdminAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await prisma.startupIdea.delete({
      where: {
        id: id,
      },
    });

    res.status(200).json({ message: 'Idea deleted successfully' });
  } catch (error) {
    console.error('Delete idea error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}