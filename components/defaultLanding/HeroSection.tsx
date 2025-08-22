import { useTranslation } from 'next-i18next';
import Link from 'next/link';

const HeroSection = () => {
  const { t } = useTranslation('common');
  return (
    <div className="hero py-52">
      <div className="hero-content text-center">
        <div className="max-w-7xl">
          <h1 className="text-5xl font-bold mb-6"> 
            Validate Your Startup Ideas
            <span className="block text-primary">Before You Build</span>
          </h1>
          <p className="py-6 text-xl font-normal text-gray-600 max-w-4xl mx-auto">
            Turn your startup concepts into data-driven decisions. Our comprehensive validation framework helps entrepreneurs test market demand, validate assumptions, and reduce the risk of building something nobody wants.
          </p>
          <div className="flex items-center justify-center gap-4 mt-8">
            <Link
              href="/auth/join"
              className="btn btn-primary px-8 py-3 text-lg no-underline"
            >
              Start Validating Ideas
            </Link>
            <Link
              href="#features"
              className="btn btn-outline px-8 py-3 text-lg"
            >
              See How It Works
            </Link>
          </div>
          <div className="mt-12 flex items-center justify-center gap-8 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Free to start</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Data-driven insights</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <span>Reduce startup risk</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
