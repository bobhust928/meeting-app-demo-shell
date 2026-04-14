import { HashRouter, Route, Switch } from 'react-router-dom';
import { MeetingHomePage } from './home-page';
import { MeetingLaunchPage } from './launch-page';

export const App = () => {
  return (
    <HashRouter>
      <Switch>
        <Route path="/launch" component={MeetingLaunchPage} />
        <Route path="/" component={MeetingHomePage} />
      </Switch>
    </HashRouter>
  );
};
