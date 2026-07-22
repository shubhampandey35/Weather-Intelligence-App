import React from 'react';
import * as Icons from 'lucide-react';

interface WeatherIconProps {
  name: string;
  className?: string;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ name, className = 'w-6 h-6' }) => {
  const IconComponent = (Icons as any)[name] || Icons.Cloud;
  return <IconComponent className={className} />;
};
