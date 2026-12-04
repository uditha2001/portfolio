import {renderToStaticMarkup} from 'react-dom/server';
import {Header,HomeIntro} from './PortfolioUI.jsx';
import {SpaceSky} from './SpaceSky.jsx';

export default renderToStaticMarkup(<div className="app at-home"><Header route="home"/><main className="bridge">
  <SpaceSky suspended/>
  <div className="hero-copy"><HomeIntro/></div>
  <div className="stage-wrap"><div className="orbit-still" role="img" aria-label="Astronaut with a tablet on Earth"/></div>
</main><footer className="footer"><span>Based in Sri Lanka</span></footer></div>);
