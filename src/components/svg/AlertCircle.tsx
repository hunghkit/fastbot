import React from 'react';
import Svg, {Circle, Path} from 'react-native-svg';

interface AlertCircleProps {
  size?: number;
  color?: string;
}

const AlertCircle: React.FC<AlertCircleProps> = ({
  size = 24,
  color = '#FF9800',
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
        d="M12 8v4"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 16h.01"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default AlertCircle;
