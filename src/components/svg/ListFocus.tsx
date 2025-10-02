import * as React from 'react';
import Svg, {
  G,
  Rect,
  Path,
  Defs,
  LinearGradient,
  Stop,
  ClipPath,
} from 'react-native-svg';
import {scaleH} from '../../utils/dimensions';
const ListFocus = () => (
  <Svg
    width={29 * scaleH}
    height={28 * scaleH}
    viewBox="0 0 29 28"
    fill="none"
    preserveAspectRatio="none">
    <G clipPath="url(#clip0_275_8347)">
      <Rect
        width={28}
        height={28}
        transform="translate(0.665039)"
        fill="white"
        fillOpacity={0.01}
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.7026 6.62803C10.9831 4.71313 7.20829 3.84111 4.39111 3.51483C2.98214 3.35164 1.83173 4.55758 1.83173 6.04546V20.8627C1.83173 22.3506 2.98214 23.5569 4.39111 23.7201C7.20829 24.0464 10.9831 24.9184 13.7026 26.8333V6.62803ZM15.6276 26.8333C18.347 24.9184 22.1218 24.0464 24.939 23.7201C26.348 23.5569 27.4984 22.3506 27.4984 20.8627V6.04546C27.4984 4.55758 26.348 3.35164 24.939 3.51483C22.1218 3.84111 18.347 4.71313 15.6276 6.62803V26.8333ZM4.73055 10.2609C4.8119 9.72248 5.3037 9.3536 5.82901 9.43698C7.50091 9.70237 9.38375 10.1459 11.1622 10.8508C11.658 11.0473 11.9045 11.6186 11.7128 12.1268C11.521 12.6349 10.9637 12.8876 10.4679 12.6911C8.85263 12.0509 7.11133 11.6371 5.5344 11.3868C5.00909 11.3034 4.64919 10.7993 4.73055 10.2609ZM5.82901 14.6984C5.3037 14.615 4.8119 14.9839 4.73055 15.5223C4.64919 16.0608 5.00909 16.5648 5.5344 16.6482C6.3291 16.7744 7.16798 16.9424 8.01292 17.1609C8.52834 17.2942 9.05159 16.974 9.18163 16.4457C9.31167 15.9174 8.99925 15.3811 8.48383 15.2478C7.57394 15.0125 6.67567 14.8328 5.82901 14.6984Z"
        fill="url(#paint0_linear_275_8347)"
      />
    </G>
    <Defs>
      <LinearGradient
        id="paint0_linear_275_8347"
        x1={29.3806}
        y1={-3.67948}
        x2={-0.00622158}
        y2={0.705542}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#FBFF48" />
        <Stop offset={1} stopColor="#02AD66" />
      </LinearGradient>
      <ClipPath id="clip0_275_8347">
        <Rect
          width={28}
          height={28}
          fill="white"
          transform="translate(0.665039)"
        />
      </ClipPath>
    </Defs>
  </Svg>
);
export default ListFocus;
