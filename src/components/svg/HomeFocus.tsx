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
const HomeFocus = () => (
  <Svg
    width={29 * scaleH}
    height={28 * scaleH}
    viewBox="0 0 29 28"
    fill="none"
    preserveAspectRatio="none">
    <G clipPath="url(#clip0_275_8190)">
      <Rect
        width={28}
        height={28}
        transform="translate(0.330017)"
        fill="white"
        fillOpacity={0.01}
      />
      <G clipPath="url(#clip1_275_8190)">
        <Path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M25.0965 10.0959L26.8862 11.2864C27.1161 11.4394 27.4265 11.377 27.5794 11.147C27.7324 10.9171 27.67 10.6067 27.44 10.4538L24.8734 8.74649L16.3791 3.09616L16.3025 3.04519C15.7365 2.66827 15.3456 2.40804 14.9115 2.30419C14.5291 2.21273 14.1306 2.21273 13.7483 2.30419C13.3142 2.40803 12.9233 2.66826 12.3572 3.04516L12.3572 3.04517L12.3572 3.04518L12.2806 3.09615L3.78628 8.74648L3.78627 8.74649L1.21953 10.4538C0.989611 10.6067 0.927202 10.9171 1.08014 11.147C1.23308 11.377 1.54345 11.4394 1.77337 11.2864L3.5632 10.0959L3.5632 17.6669V17.6898C3.5632 19.0705 3.5632 20.1374 3.63299 20.9916C3.70363 21.8563 3.84829 22.5468 4.16267 23.1638C4.68997 24.1987 5.53137 25.0401 6.56626 25.5674C7.18327 25.8818 7.87382 26.0264 8.7385 26.0971C9.59262 26.1669 10.6595 26.1669 12.0403 26.1669H12.0403H12.0403H12.0632H16.5965H16.6194H16.6194H16.6194C18.0002 26.1669 19.0671 26.1669 19.9212 26.0971C20.7859 26.0264 21.4764 25.8818 22.0934 25.5674C23.1283 25.0401 23.9697 24.1987 24.497 23.1638C24.8114 22.5468 24.956 21.8563 25.0267 20.9916C25.0965 20.1374 25.0965 19.0705 25.0965 17.6897V17.6897V17.6897V17.6669V10.0959ZM8.91336 16.3334C8.91336 13.3419 11.3385 10.9168 14.33 10.9168C17.3216 10.9168 19.7467 13.3419 19.7467 16.3334C19.7467 19.325 17.3216 21.7501 14.33 21.7501C11.3385 21.7501 8.91336 19.325 8.91336 16.3334Z"
          fill="url(#paint0_linear_275_8190)"
        />
      </G>
    </G>
    <Defs>
      <LinearGradient
        id="paint0_linear_275_8190"
        x1={29.6187}
        y1={-5.12787}
        x2={-0.895764}
        y2={-0.515359}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#FBFF48" />
        <Stop offset={1} stopColor="#02AD66" />
      </LinearGradient>
      <ClipPath id="clip0_275_8190">
        <Rect
          width={28}
          height={28}
          fill="white"
          transform="translate(0.330017)"
        />
      </ClipPath>
      <ClipPath id="clip1_275_8190">
        <Rect
          width={28}
          height={28}
          fill="white"
          transform="translate(0.330017)"
        />
      </ClipPath>
    </Defs>
  </Svg>
);
export default HomeFocus;
