import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { PlusIcon, LightBulbIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

import { Card, Loading } from '@/components/shared';
import { NextPageWithLayout } from 'types';
import useTeam from 'hooks/useTeam';

interface StartupIdea {
  id: string;
  title: string;
  description: string;
  industry: string;
  stage: string;
  tags: string[];
  createdAt: string;
  creator: {
    id: string;
    name: string;
    email: string;
    image?: string;
  };
  validations: Array<{
    id: string;
    name: string;
    status: string;
    score?: number;
  }>;
  experiments: Array<{
    id: string;
    name: string;
    type: string;
    status: string;
  }>;
  feedbacks: Array<{
    id: string;
    type: string;
    rating?: number;
  }>;
  _count: {
    validations: number;
    experiments: number;
    feedbacks: number;
    collaborators: number;
  };
}

const formatIndustry = (industry: string) => {
  return industry.charAt(0) + industry.slice(1).toLowerCase();
};

const formatStage = (stage: string) => {
  return stage.charAt(0) + stage.slice(1).toLowerCase();
};

const getStageColor = (stage: string) => {
  const colors = {
    CONCEPT: 'badge-primary',
    VALIDATION: 'badge-secondary', 
    PROTOTYPE: 'badge-accent',
    MVP: 'badge-warning',
    GROWTH: 'badge-success',
  };
  return colors[stage as keyof typeof colors] || 'badge-neutral';
};

const IdeasPage: NextPageWithLayout = () => {
  const router = useRouter();
  const { t } = useTranslation('common');
  const { team, isLoading: teamLoading } = useTeam();
  const [ideas, setIdeas] = useState<StartupIdea[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (team) {
      fetchIdeas();
    }
  }, [team]);

  const fetchIdeas = async () => {
    if (!team) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/ideas?teamId=${team.id}`);
      if (response.ok) {
        const data = await response.json();
        setIdeas(data);
      } else {
        toast.error('Failed to fetch ideas');
      }
    } catch (error) {
      toast.error('An error occurred while fetching ideas');
      console.error('Fetch ideas error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (teamLoading || loading) {
    return <Loading />;
  }

  if (!team) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Team Not Found</h2>
          <p className="text-gray-600 mb-4">The requested team does not exist or you don't have access.</p>
          <button 
            onClick={() => router.push('/teams')}
            className="btn btn-primary"
          >
            Go to Teams
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Startup Ideas</h1>
          <p className="text-gray-600">
            Manage and validate your startup concepts for {team.name}
          </p>
        </div>
        <Link 
          href="/ideas/new"
          className="btn btn-primary gap-2"
        >
          <PlusIcon className="w-5 h-5" />
          New Idea
        </Link>
      </div>

      {ideas.length === 0 ? (
        <Card>
          <Card.Body className="text-center py-16">
            <LightBulbIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Ideas Yet</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Start your validation journey by submitting your first startup idea. 
              Our framework will help you test and validate your assumptions.
            </p>
            <Link 
              href="/ideas/new"
              className="btn btn-primary gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Submit Your First Idea
            </Link>
          </Card.Body>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ideas.map((idea) => (
            <Card key={idea.id} className="hover:shadow-lg transition-shadow">
              <Card.Body>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                      {idea.title}
                    </h3>
                    <p className="text-gray-600 text-sm line-clamp-3 mb-3">
                      {idea.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className={`badge ${getStageColor(idea.stage)} badge-sm`}>
                    {formatStage(idea.stage)}
                  </span>
                  <span className="badge badge-outline badge-sm">
                    {formatIndustry(idea.industry)}
                  </span>
                  {idea.tags.slice(0, 2).map((tag, index) => (
                    <span key={index} className="badge badge-ghost badge-sm">
                      {tag}
                    </span>
                  ))}
                  {idea.tags.length > 2 && (
                    <span className="badge badge-ghost badge-sm">
                      +{idea.tags.length - 2}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <div className="text-gray-500">Validations</div>
                    <div className="font-semibold">{idea._count.validations}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Experiments</div>
                    <div className="font-semibold">{idea._count.experiments}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Feedback</div>
                    <div className="font-semibold">{idea._count.feedbacks}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Team</div>
                    <div className="font-semibold">{idea._count.collaborators + 1}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-auto pt-4 border-t">
                  <div className="flex items-center gap-2">
                    {idea.creator.image ? (
                      <img 
                        src={idea.creator.image} 
                        alt={idea.creator.name}
                        className="w-6 h-6 rounded-full"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs">
                        {idea.creator.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="text-sm text-gray-600">{idea.creator.name}</span>
                  </div>
                  <Link 
                    href={`/teams/${team.slug}/ideas/${idea.id}`}
                    className="btn btn-sm btn-outline gap-2"
                  >
                    <ChartBarIcon className="w-4 h-4" />
                    View
                  </Link>
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export const getServerSideProps = async (context: GetServerSidePropsContext) => {
  const { locale } = context;

  return {
    props: {
      ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
    },
  };
};

export default IdeasPage;