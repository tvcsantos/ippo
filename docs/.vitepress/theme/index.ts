import DefaultTheme from 'vitepress/theme-without-fonts';
// The guide shares the app's colours and font, so the two can't drift apart.
import '../../../src/ui/styles/fonts.css';
import '../../../src/ui/styles/tokens.css';
import './style.css';

export default DefaultTheme;
