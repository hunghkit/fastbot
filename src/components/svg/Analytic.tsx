import * as React from 'react';
import Svg, {
  Path,
  G,
  Defs,
  LinearGradient,
  Stop,
  ClipPath,
} from 'react-native-svg';

export const Analytic = (props: any) => {
  return (
    <Svg width={32} height={32} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.75 2a.75.75 0 00-1.5 0v1.5h-6.5V2a.75.75 0 10-1.5 0v1.5H7a4 4 0 00-4 4V18a4 4 0 004 4h10a4 4 0 004-4V7.5a4 4 0 00-4-4h-.25V2zM8 16.25a.75.75 0 000 1.5h8a.75.75 0 000-1.5H8z"
        fill="url(#paint0_linear_271_4716)"
      />
      <G clipPath="url(#clip0_271_4716)" fill="#000">
        <Path d="M8.68 13.745s-.277-2.22.303-3.533c.58-1.312 1.16-2.044 1.413-1.968.253.076.076.808.051.984l-.025.177s1.312-2.499 3.558-3.381c2.246-.882 3.81-1.085 4.264-1.01.455.076.177.53-.151 1.237-.328.706-1.338 3.053-2.725 4.163l-1.514 1.212s.404.025.832 0c.429-.025.152.429-.202.732-.353.303-1.463 1.413-2.8 1.867-1.338.454-1.691.429-1.691.429s1.463-2.75 2.75-4.038c1.287-1.287 2.27-2.22 2.372-2.422.101-.202.025-1.11-.555-1.085-.58.025-1.035.177-2.246 1.539-.55.618-1.41 1.574-2.12 2.599-.853 1.233-1.513 2.498-1.513 2.498z" />
        <Path d="M8.024 17s-.151-.58.302-1.716c.454-1.136 2.422-4.29 3.71-5.627 1.286-1.336 1.942-2.144 2.346-2.068.404.075.48.504.15.756-.327.253-2.472 2.17-3.557 3.937s-1.893 3.306-2.044 3.659c-.151.353-.78.63-.907 1.059z" />
      </G>
      <Defs>
        <LinearGradient
          id="paint0_linear_271_4716"
          x1={12}
          y1={1.25}
          x2={12}
          y2={22}
          gradientUnits="userSpaceOnUse">
          <Stop stopColor="#00FF95" />
          <Stop offset={1} stopColor="#00FF29" />
        </LinearGradient>
        <ClipPath id="clip0_271_4716">
          <Path fill="#fff" transform="translate(8 5)" d="M0 0H10.4823V12H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};
