import React from 'react';
import Svg, {Circle, Path} from 'react-native-svg';

interface CheckCircleProps {
  size?: number;
  color?: string;
}

const CheckCircle: React.FC<CheckCircleProps> = ({
  size = 24,
  color = '#4CAF50',
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle
        cx="12"
        cy="12"
        r="10"
        stroke={color}
        strokeWidth="2"
        fill="none"
      />
      <Path
        d="M9 12l2 2 4-4"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default CheckCircle;
