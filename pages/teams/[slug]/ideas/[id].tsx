import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { 
  PencilIcon, 
  PlayIcon, 
  ChartBarIcon,
  LightBulbIcon,
  UserGroupIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

import { Card, Loading } from '@/components/shared';
import { NextPageWithLayout } from 'types';
import useTeam from 'hooks/useTeam';

interface StartupIdea {
  id: string;
  title: string;
  description: string;
  problemStatement: string;
  solutionDescription: string;
  targetMarket: string;
  valueProposition: string;
  businessModel?: string;
  revenueStreams?: string;
  keyMetrics?: string;
  industry: string;
  stage: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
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
    updatedAt: string;
  }>;
  experiments: Array<{
    id: string;
    name: string;
    type: string;
    status: string;
    updatedAt: string;
  }>;
  feedbacks: Array<{
    id: string;
    type: string;
    title: string;
    rating?: number;
    createdAt: string;
    provider: {
      name: string;
      image?: string;
    };
  }>;
  collaborators: Array<{
    id: string;
    role: string;
    user: {
      name: string;
      email: string;
      image?: string;
    };
  }>;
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

const getStatusColor = (status: string) => {
  const colors = {
    NOT_STARTED: 'badge-ghost',
    IN_PROGRESS: 'badge-warning',
    COMPLETED: 'badge-success',
    NEEDS_REVISION: 'badge-error',
  };
  return colors[status as keyof typeof colors] || 'badge-neutral';
};

const IdeaDetailPage: NextPageWithLayout = () => {
  const router = useRouter();
  const { t } = useTranslation('common');
  const { team, isLoading: teamLoading } = useTeam();
  const [idea, setIdea] = useState<StartupIdea | null>(null);
  const [loading, setLoading] = useState(true);
  const { id } = router.query;

  useEffect(() => {
    if (team && id) {
      fetchIdea();
    }
  }, [team, id]);

  const fetchIdea = async () => {
    if (!team || !id) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/ideas/${id}?teamId=${team.id}`);
      if (response.ok) {
        const data = await response.json();
        setIdea(data);
      } else if (response.status === 404) {
        toast.error('Idea not found');
        router.push(`/teams/${team.slug}/ideas`);
      } else {
        toast.error('Failed to fetch idea details');
      }
    } catch (error) {
      toast.error('An error occurred while fetching idea details');
      console.error('Fetch idea error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (teamLoading || loading) {
    return <Loading />;
  }

  if (!team || !idea) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Idea Not Found</h2>
          <p className="text-gray-600 mb-4">The requested idea does not exist or you don't have access.</p>
          <button 
            onClick={() => router.push(`/teams/${team?.slug}/ideas`)}
            className="btn btn-primary"
          >
            Back to Ideas
          </button>
        </div>
      </div>
    );
  }

  const averageRating = idea.feedbacks.length > 0 
    ? idea.feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / idea.feedbacks.length 
    : 0;

  const completedValidations = idea.validations.filter(v => v.status === 'COMPLETED').length;
  const completedExperiments = idea.experiments.filter(e => e.status === 'COMPLETED').length;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex-1">
          <div className="flex items-center gap-4 mb-4">
            <Link 
              href={`/teams/${team.slug}/ideas`}
              className="btn btn-ghost btn-sm"
            >
              ← Back to Ideas
            </Link>
          </div>
          <h1 className="text-3xl font-bold mb-2">{idea.title}</h1>
          <p className="text-gray-600 mb-4">{idea.description}</p>
          <div className="flex flex-wrap gap-2">
            <span className={`badge ${getStageColor(idea.stage)}`}>
              {formatStage(idea.stage)}
            </span>
            <span className="badge badge-outline">
              {formatIndustry(idea.industry)}
            </span>
            {idea.tags.map((tag, index) => (
              <span key={index} className="badge badge-ghost">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-outline gap-2">
            <PencilIcon className="w-5 h-5" />
            Edit
          </button>
          <Link 
            href={`/teams/${team.slug}/ideas/${idea.id}/validate`}
            className="btn btn-primary gap-2"
          >
            <PlayIcon className="w-5 h-5" />
            Start Validating
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <Card.Body className="text-center">
            <div className="text-2xl font-bold text-primary">{completedValidations}</div>
            <div className="text-sm text-gray-600">Validations Complete</div>
          </Card.Body>
        </Card>
        <Card>
          <Card.Body className="text-center">
            <div className="text-2xl font-bold text-secondary">{completedExperiments}</div>
            <div className="text-sm text-gray-600">Experiments Done</div>
          </Card.Body>
        </Card>
        <Card>
          <Card.Body className="text-center">
            <div className="text-2xl font-bold text-accent">{idea.feedbacks.length}</div>
            <div className="text-sm text-gray-600">Feedback Received</div>
          </Card.Body>
        </Card>
        <Card>
          <Card.Body className="text-center">
            <div className="text-2xl font-bold text-warning">
              {averageRating > 0 ? averageRating.toFixed(1) : 'N/A'}
            </div>
            <div className="text-sm text-gray-600">Average Rating</div>
          </Card.Body>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Problem & Solution */}
          <Card>
            <Card.Body>
              <h3 className="text-xl font-semibold mb-4">Problem & Solution</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Problem Statement</h4>
                  <p className="text-gray-600">{idea.problemStatement}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Solution Description</h4>
                  <p className="text-gray-600">{idea.solutionDescription}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Value Proposition</h4>
                  <p className="text-gray-600">{idea.valueProposition}</p>
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Market & Business Model */}
          <Card>
            <Card.Body>
              <h3 className="text-xl font-semibold mb-4">Market & Business</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Target Market</h4>
                  <p className="text-gray-600">{idea.targetMarket}</p>
                </div>
                {idea.businessModel && (
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Business Model</h4>
                    <p className="text-gray-600">{idea.businessModel}</p>
                  </div>
                )}
                {idea.revenueStreams && (
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Revenue Streams</h4>
                    <p className="text-gray-600">{idea.revenueStreams}</p>
                  </div>
                )}
                {idea.keyMetrics && (
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Key Metrics</h4>
                    <p className="text-gray-600">{idea.keyMetrics}</p>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>

          {/* Recent Activity */}
          <Card>
            <Card.Body>
              <h3 className="text-xl font-semibold mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {idea.validations.slice(0, 3).map((validation) => (
                  <div key={validation.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                    <ChartBarIcon className="w-5 h-5 text-primary" />
                    <div className="flex-1">
                      <div className="font-medium">{validation.name}</div>
                      <div className="text-sm text-gray-600">
                        Validation • {new Date(validation.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <span className={`badge badge-sm ${getStatusColor(validation.status)}`}>
                      {validation.status.replace('_', ' ').toLowerCase()}
                    </span>
                  </div>
                ))}
                {idea.experiments.slice(0, 3).map((experiment) => (
                  <div key={experiment.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                    <LightBulbIcon className="w-5 h-5 text-secondary" />
                    <div className="flex-1">
                      <div className="font-medium">{experiment.name}</div>
                      <div className="text-sm text-gray-600">
                        {experiment.type} • {new Date(experiment.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <span className={`badge badge-sm ${getStatusColor(experiment.status)}`}>
                      {experiment.status.replace('_', ' ').toLowerCase()}
                    </span>
                  </div>
                ))}
                {idea.validations.length === 0 && idea.experiments.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No validation activity yet</p>
                )}
              </div>
            </Card.Body>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Team Members */}
          <Card>
            <Card.Body>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <UserGroupIcon className="w-5 h-5" />
                Team Members
              </h3>
              <div className="space-y-3">
                {/* Creator */}
                <div className="flex items-center gap-3">
                  {idea.creator.image ? (
                    <img 
                      src={idea.creator.image} 
                      alt={idea.creator.name}
                      className="w-8 h-8 rounded-full"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm">
                      {idea.creator.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="font-medium">{idea.creator.name}</div>
                    <div className="text-sm text-gray-600">Creator</div>
                  </div>
                </div>
                {/* Collaborators */}
                {idea.collaborators.map((collaborator) => (
                  <div key={collaborator.id} className="flex items-center gap-3">
                    {collaborator.user.image ? (
                      <img 
                        src={collaborator.user.image} 
                        alt={collaborator.user.name}
                        className="w-8 h-8 rounded-full"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-400 text-white flex items-center justify-center text-sm">
                        {collaborator.user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="font-medium">{collaborator.user.name}</div>
                      <div className="text-sm text-gray-600">{collaborator.role}</div>
                    </div>
                  </div>
                ))}
              </div>
              <button className="btn btn-outline btn-sm w-full mt-4">
                Invite Collaborators
              </button>
            </Card.Body>
          </Card>

          {/* Recent Feedback */}
          <Card>
            <Card.Body>
              <h3 className="text-lg font-semibold mb-4">Recent Feedback</h3>
              <div className="space-y-3">
                {idea.feedbacks.slice(0, 3).map((feedback) => (
                  <div key={feedback.id} className="p-3 bg-gray-50 rounded">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-sm">{feedback.title}</div>
                      {feedback.rating && (
                        <div className="text-yellow-500">
                          {'★'.repeat(feedback.rating)}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {feedback.provider.image ? (
                        <img 
                          src={feedback.provider.image} 
                          alt={feedback.provider.name}
                          className="w-5 h-5 rounded-full"
                        />
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-gray-400 text-white flex items-center justify-center text-xs">
                          {feedback.provider.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="text-sm text-gray-600">{feedback.provider.name}</span>
                      <span className="text-xs text-gray-500">
                        {new Date(feedback.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
                {idea.feedbacks.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No feedback yet</p>
                )}
              </div>
            </Card.Body>
          </Card>

          {/* Idea Info */}
          <Card>
            <Card.Body>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <ClockIcon className="w-5 h-5" />
                Idea Information
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Created:</span>
                  <span>{new Date(idea.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Last Updated:</span>
                  <span>{new Date(idea.updatedAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Stage:</span>
                  <span>{formatStage(idea.stage)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Industry:</span>
                  <span>{formatIndustry(idea.industry)}</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>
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

export default IdeaDetailPage;