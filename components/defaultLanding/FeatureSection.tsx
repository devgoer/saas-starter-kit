import { useTranslation } from 'next-i18next';
import Link from 'next/link';

import features from './data/features.json';

const FeatureSection = () => {
  const { t } = useTranslation('common');
  return (
    <section id="features" className="py-20 px-2 bg-gray-50 dark:bg-gray-900">
      <div className="flex flex-col justify-center space-y-12 max-w-7xl mx-auto">
        <div className="text-center">
          <h2 className="text-4xl font-bold normal-case mb-4">
            Everything You Need to Validate Your Startup Ideas
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Our comprehensive validation platform provides all the tools and frameworks 
            you need to test your assumptions and make data-driven decisions.
          </p>
        </div>
        <div className="flex items-center justify-center">
          <div className="grid grid-cols-1 xl:grid-cols-3 md:grid-cols-2 gap-6">
            {features.map((feature: any, index) => {
              return (
                <div
                  className="card bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-shadow border-0"
                  key={index}
                >
                  <div className="card-body p-6">
                    <div className="text-4xl mb-4">{feature.icon}</div>
                    <h3 className="card-title text-lg font-semibold mb-3">{feature.name}</h3>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="text-center">
          <Link
            href="/auth/join"
            className="btn btn-primary btn-lg px-8"
          >
            Get Started for Free
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;
