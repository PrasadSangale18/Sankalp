import React from 'react';
import { CogniGuideStudio } from '../../cogniguide/CogniGuideStudio';

export const CogniGuideUtil: React.FC = () => {
  return (
    <div className="w-full flex justify-center py-2">
      <CogniGuideStudio isModal={false} />
    </div>
  );
};
