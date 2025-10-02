import * as React from 'react';
import Svg, {G, Rect, Path, Defs, ClipPath} from 'react-native-svg';
import {scaleH} from '../../utils/dimensions';
const Search = () => (
  <Svg
    preserveAspectRatio="none"
    width={24 * scaleH}
    height={24 * scaleH}
    viewBox="0 0 24 24"
    fill="none">
    <G clipPath="url(#clip0_277_748)">
      <Rect width={24} height={24} fill="white" fillOpacity={0.01} />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2.99992 11C2.99992 6.58172 6.58165 3 10.9999 3C15.4182 3 18.9999 6.58172 18.9999 11C18.9999 15.4183 15.4182 19 10.9999 19C6.58165 19 2.99992 15.4183 2.99992 11ZM10.9999 1C5.47708 1 0.999924 5.47715 0.999924 11C0.999924 16.5228 5.47708 21 10.9999 21C13.1413 21 15.1254 20.327 16.7523 19.1809C16.9778 19.022 17.0905 18.9426 17.195 18.9221C17.292 18.9031 17.3779 18.9105 17.4702 18.9458C17.5696 18.9839 17.66 19.0742 17.8407 19.2549L20.6569 22.0711C21.0474 22.4616 21.6805 22.4616 22.0711 22.0711C22.4616 21.6805 22.4616 21.0474 22.0711 20.6569L19.2549 17.8407C19.0742 17.66 18.9838 17.5696 18.9458 17.4702C18.9104 17.3779 18.903 17.292 18.9221 17.195C18.9426 17.0905 19.022 16.9778 19.1809 16.7523C20.3269 15.1254 20.9999 13.1413 20.9999 11C20.9999 5.47715 16.5228 1 10.9999 1Z"
        fill="white"
      />
    </G>
    <Defs>
      <ClipPath id="clip0_277_748">
        <Rect width={24} height={24} fill="white" />
      </ClipPath>
    </Defs>
  </Svg>
);
export default Search;
