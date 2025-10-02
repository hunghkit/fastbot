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
/* SVGR has dropped some elements not supported by react-native-svg: filter */
const BotFocus = () => (
  <Svg
    width={28 * scaleH}
    height={28 * scaleH}
    viewBox="0 0 28 28"
    fill="none"
    preserveAspectRatio="none">
    <G clipPath="url(#clip0_275_8286)">
      <Rect
        width={28}
        height={28}
        transform="translate(-0.00494385)"
        fill="white"
        fillOpacity={0.01}
      />
      <G clipPath="url(#clip1_275_8286)">
        <G opacity={0.5} filter="url(#filter0_d_275_8286)">
          <Path
            d="M13.9931 27.9962C21.7241 27.9962 27.9912 21.729 27.9912 13.9981C27.9912 6.26716 21.7241 0 13.9931 0C6.26222 0 -0.00494385 6.26716 -0.00494385 13.9981C-0.00494385 21.729 6.26222 27.9962 13.9931 27.9962Z"
            fill="#057646"
          />
        </G>
        <Path
          d="M13.9932 21.377C10.9033 21.377 8.27172 23.4241 7.28632 26.2887C9.27622 27.3772 11.564 27.996 13.9932 27.996C16.4223 27.996 18.7101 27.3772 20.7 26.2887C19.7146 23.428 17.0869 21.377 13.9932 21.377Z"
          fill="url(#paint0_linear_275_8286)"
        />
        <Path
          d="M13.9932 20.6819C11.4685 20.6819 9.33731 23.3287 8.6651 26.9495C10.3074 27.6255 12.1064 27.9998 13.9932 27.9998C15.8799 27.9998 17.6789 27.6255 19.3212 26.9495C18.6528 23.3287 16.5216 20.6819 13.9932 20.6819Z"
          fill="#EEEFF1"
        />
        <Path
          d="M13.9931 22.7178C15.9654 22.7178 17.5643 22.1057 17.5643 21.3505C17.5643 20.5953 15.9654 19.9832 13.9931 19.9832C12.0208 19.9832 10.422 20.5953 10.422 21.3505C10.422 22.1057 12.0208 22.7178 13.9931 22.7178Z"
          fill="url(#paint1_linear_275_8286)"
        />
        <Path
          d="M6.53006 6.91699H5.95715V13.5016H6.53006V6.91699Z"
          fill="#EEEFF1"
        />
        <Path
          d="M22.033 6.91699H21.4601V13.5016H22.033V6.91699Z"
          fill="#EEEFF1"
        />
        <Path
          d="M6.98455 17.1719C8.25652 17.1719 9.28765 16.1407 9.28765 14.8688C9.28765 13.5968 8.25652 12.5657 6.98455 12.5657C5.71259 12.5657 4.68146 13.5968 4.68146 14.8688C4.68146 16.1407 5.71259 17.1719 6.98455 17.1719Z"
          fill="url(#paint2_linear_275_8286)"
        />
        <Path
          d="M21.3692 17.1427C22.6252 16.9421 23.4809 15.7613 23.2803 14.5052C23.0797 13.2491 21.8988 12.3935 20.6428 12.5941C19.3867 12.7947 18.5311 13.9755 18.7317 15.2316C18.9323 16.4876 20.1131 17.3433 21.3692 17.1427Z"
          fill="url(#paint3_linear_275_8286)"
        />
        <Path
          d="M13.8633 8.38737C9.71925 8.45612 6.43457 11.9241 6.43457 16.0682V19.2879C6.43457 20.4299 7.35886 21.3542 8.50086 21.3542H19.4778C20.6198 21.3542 21.5441 20.4299 21.5441 19.2879V15.9421C21.5517 11.7255 18.099 8.3148 13.8633 8.38737Z"
          fill="url(#paint4_linear_275_8286)"
        />
        <Path
          d="M13.8633 7.57378C9.71925 7.64252 6.43457 11.1105 6.43457 15.2546V18.9976C6.43457 19.8531 7.12588 20.5444 7.98143 20.5444H20.0011C20.8566 20.5444 21.5479 19.8531 21.5479 18.9976V15.1324C21.5517 10.9157 18.099 7.50503 13.8633 7.57378Z"
          fill="url(#paint5_linear_275_8286)"
        />
        <Path
          d="M13.8938 8.96026C10.6741 9.01373 8.1189 11.7408 8.1189 14.9987V17.9397C8.1189 18.6119 8.65743 19.158 9.32201 19.158H18.6643C19.3288 19.158 19.8674 18.6119 19.8674 17.9397V14.8994C19.8674 11.588 17.1861 8.90679 13.8938 8.96026Z"
          fill="url(#paint6_linear_275_8286)"
        />
        <Path
          d="M13.8938 9.45305C10.6741 9.50652 8.1189 12.2336 8.1189 15.4915V17.9436C8.1189 18.6158 8.65743 19.162 9.32201 19.162H18.6643C19.3288 19.162 19.8674 18.6158 19.8674 17.9436V15.3922C19.8674 12.077 17.1861 9.39576 13.8938 9.45305Z"
          fill="#010B06"
        />
        <Path
          d="M6.37436 7.32251C6.81778 7.25008 7.11852 6.83191 7.04609 6.38849C6.97367 5.94508 6.55549 5.64433 6.11208 5.71676C5.66866 5.78919 5.36792 6.20736 5.44035 6.65077C5.51277 7.09419 5.93095 7.39494 6.37436 7.32251Z"
          fill="url(#paint7_linear_275_8286)"
        />
        <Path
          d="M22.4967 6.83272C22.6705 6.41838 22.4755 5.9416 22.0612 5.76781C21.6468 5.59402 21.17 5.78903 20.9963 6.20337C20.8225 6.61772 21.0175 7.0945 21.4318 7.26829C21.8462 7.44208 22.3229 7.24707 22.4967 6.83272Z"
          fill="url(#paint8_linear_275_8286)"
        />
        <Path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M13.9951 12.8333C13.7373 12.8333 13.5284 13.0422 13.5284 13.2999V14.6999H12.1284C11.8707 14.6999 11.6617 14.9089 11.6617 15.1666C11.6617 15.4243 11.8707 15.6333 12.1284 15.6333H13.5284V17.0333C13.5284 17.291 13.7373 17.4999 13.9951 17.4999C14.2528 17.4999 14.4617 17.291 14.4617 17.0333V15.6333H15.8617C16.1195 15.6333 16.3284 15.4243 16.3284 15.1666C16.3284 14.9089 16.1195 14.6999 15.8617 14.6999H14.4617V13.2999C14.4617 13.0422 14.2528 12.8333 13.9951 12.8333Z"
          fill="url(#paint9_linear_275_8286)"
        />
      </G>
    </G>
    <Defs>
      <LinearGradient
        id="paint0_linear_275_8286"
        x1={21.6837}
        y1={19.3403}
        x2={7.08694}
        y2={23.3531}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#FBFF48" />
        <Stop offset={1} stopColor="#02AD66" />
      </LinearGradient>
      <LinearGradient
        id="paint1_linear_275_8286"
        x1={18.088}
        y1={19.1417}
        x2={10.6607}
        y2={21.7731}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#FBFF48" />
        <Stop offset={1} stopColor="#02AD66" />
      </LinearGradient>
      <LinearGradient
        id="paint2_linear_275_8286"
        x1={9.62544}
        y1={11.1484}
        x2={4.3316}
        y2={11.8665}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#FBFF48" />
        <Stop offset={1} stopColor="#02AD66" />
      </LinearGradient>
      <LinearGradient
        id="paint3_linear_275_8286"
        x1={23.0271}
        y1={10.778}
        x2={17.9127}
        y2={12.322}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#FBFF48" />
        <Stop offset={1} stopColor="#02AD66" />
      </LinearGradient>
      <LinearGradient
        id="paint4_linear_275_8286"
        x1={22.6522}
        y1={4.39608}
        x2={5.39843}
        y2={7.1231}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#FBFF48" />
        <Stop offset={1} stopColor="#02AD66" />
      </LinearGradient>
      <LinearGradient
        id="paint5_linear_275_8286"
        x1={22.6562}
        y1={3.58146}
        x2={5.39814}
        y2={6.30909}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#FBFF48" />
        <Stop offset={1} stopColor="#02AD66" />
      </LinearGradient>
      <LinearGradient
        id="paint6_linear_275_8286"
        x1={20.7289}
        y1={5.82145}
        x2={7.30589}
        y2={7.91903}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#FBFF48" />
        <Stop offset={1} stopColor="#02AD66" />
      </LinearGradient>
      <LinearGradient
        id="paint7_linear_275_8286"
        x1={6.95201}
        y1={5.07231}
        x2={5.14743}
        y2={5.62409}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#FBFF48" />
        <Stop offset={1} stopColor="#02AD66" />
      </LinearGradient>
      <LinearGradient
        id="paint8_linear_275_8286"
        x1={20.8954}
        y1={5.14946}
        x2={20.406}
        y2={6.97205}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#FBFF48" />
        <Stop offset={1} stopColor="#02AD66" />
      </LinearGradient>
      <LinearGradient
        id="paint9_linear_275_8286"
        x1={16.6706}
        y1={11.3974}
        x2={11.3073}
        y2={12.1249}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#FBFF48" />
        <Stop offset={1} stopColor="#02AD66" />
      </LinearGradient>
      <ClipPath id="clip0_275_8286">
        <Rect
          width={28}
          height={28}
          fill="white"
          transform="translate(-0.00494385)"
        />
      </ClipPath>
      <ClipPath id="clip1_275_8286">
        <Rect
          width={28}
          height={28}
          fill="white"
          transform="translate(-0.00494385)"
        />
      </ClipPath>
    </Defs>
  </Svg>
);
export default BotFocus;
