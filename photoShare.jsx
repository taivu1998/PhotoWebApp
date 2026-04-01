import React from 'react';
import ReactDOM from 'react-dom';
import {
  HashRouter, Route, Switch, Redirect
} from 'react-router-dom';
import {
  Grid, Paper
} from '@material-ui/core';
import axios from 'axios';
import './styles/main.css';

// Import necessary components.
import TopBar from './components/topBar/TopBar';
import UserDetail from './components/userDetail/UserDetail';
import UserList from './components/userList/UserList';
import UserPhotos from './components/userPhotos/UserPhotos';
import LoginRegister from './components/loginRegister/LoginRegister';
import PhotoUpload from './components/photoUpload/PhotoUpload';
import ActivityFeed from './components/activityFeed/ActivityFeed';

class PhotoShare extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      userName: "",
      displayMode: "",
      userIsLoggedIn: false,
      loggedInUserId: undefined,
      loggedInUserFirstName: "",
      newPhotoUploadedFlipped: false,
      newActivityAddedFlipped: false,
      currentView: undefined,
      authIsPending: true,
    }
  }

  componentDidMount() {
    axios.get("/admin/session")
      .then(output => {
        const user = output.data;
        this.setLoggedInUserInfo(user._id, user.first_name);
      })
      .catch(error => {
        this.setState({
          authIsPending: false,
        });
        if (error.response && error.response.status !== 401) {
          console.log(error.response);
        }
      });
  }

  setUserInfo = (newUserName, newDisplayMode) => {
    this.setState({
      userName: newUserName,
      displayMode: newDisplayMode,
    });
  }

  setCurrentView = (currentView) => {
    this.setState({
      currentView: currentView,
    });
  }

  setLoggedInUserInfo = (loggedInUserId, loggedInUserFirstName) => {
    this.setState({
      userIsLoggedIn: true,
      loggedInUserId: loggedInUserId,
      loggedInUserFirstName: loggedInUserFirstName,
      authIsPending: false,
    });
  }

  setLoggedOut = () => {
    this.setState({
      userIsLoggedIn: false,
      loggedInUserId: undefined,
      loggedInUserFirstName: "",
      userName: "",
      displayMode: "",
      currentView: undefined,
      authIsPending: false,
    });
  }

  setNewPhotoUploaded = () => {
    this.setState(prevState => ({
      newPhotoUploadedFlipped: !prevState.newPhotoUploadedFlipped,
    }));
  }

  setNewActivityAdded = () => {
    this.setState(prevState => ({
      newActivityAddedFlipped: !prevState.newActivityAddedFlipped,
    }));
  }

  render() {
    return (
      <HashRouter>
      <div>
      <Grid container spacing={8}>
        <Grid item xs={12}>
          <TopBar 
            userName={this.state.userName} 
            displayMode={this.state.displayMode}
            userIsLoggedIn={this.state.userIsLoggedIn}
            loggedInUserFirstName={this.state.loggedInUserFirstName}
            currentView={this.state.currentView}
            authIsPending={this.state.authIsPending}
            onLoggedOut={this.setLoggedOut}
            onNewActivityAdded={this.setNewActivityAdded}
          />
        </Grid>

        <div className="cs142-main-topbar-buffer"/>
        <Grid item sm={3}>
          <Paper  className="cs142-main-grid-item">
            {this.state.userIsLoggedIn && 
              <UserList 
                loggedInUserId={this.state.loggedInUserId} 
                newActivityAddedFlipped={this.state.newActivityAddedFlipped}
                onNewUserInfo={this.setUserInfo} 
            />}
          </Paper>
        </Grid>

        <Grid item sm={9}>
          <Paper className="cs142-main-grid-item">
            {
              this.state.authIsPending ?

              null

              :

              this.state.userIsLoggedIn ?

              <Switch>
                <Route path="/users/:userId" render={ props => 
                  <UserDetail {...props} 
                    onNewUserInfo={this.setUserInfo} 
                    onCurrentView={this.setCurrentView}
                  /> }
                />
                <Route path="/photos/:userId" render ={ props => 
                  <UserPhotos 
                    {...props} 
                    onNewUserInfo={this.setUserInfo} 
                    newPhotoUploadedFlipped={this.state.newPhotoUploadedFlipped}
                    onNewActivityAdded={this.setNewActivityAdded}
                    onCurrentView={this.setCurrentView}
                  /> }
                />
                <Route path="/users" render ={ props => 
                  <UserList 
                    {...props} 
                    loggedInUserId={this.state.loggedInUserId}
                    newActivityAddedFlipped={this.state.newActivityAddedFlipped}
                    onNewUserInfo={this.setUserInfo} 
                    onCurrentView={this.setCurrentView}
                  /> }
                />
                <Route path="/photoupload" render ={ props => 
                  <PhotoUpload 
                    {...props} 
                    loggedInUserId={this.state.loggedInUserId}
                    onNewPhotoUploaded={this.setNewPhotoUploaded} 
                    onNewActivityAdded={this.setNewActivityAdded}
                    onCurrentView={this.setCurrentView}
                  /> }
                />
                <Route path="/activityfeed" render ={ props =>
                  <ActivityFeed
                    {...props}
                    newActivityAddedFlipped={this.state.newActivityAddedFlipped}
                    onCurrentView={this.setCurrentView}
                  /> }
                />
                <Redirect path="/" to={"/users/" + this.state.loggedInUserId} />
                <Redirect path="/login-register" to={"/users/" + this.state.loggedInUserId} />
              </Switch>

              :

              <Switch>
                <Route path="/login-register" render={ props => 
                  <LoginRegister 
                    {...props} 
                    onLoggedInUserInfo={this.setLoggedInUserInfo}
                    onNewActivityAdded={this.setNewActivityAdded}
                    onCurrentView={this.setCurrentView}
                  /> }
                />
                <Redirect path="/users/:userId" to="/login-register" />
                <Redirect path="/photos/:userId" to="/login-register" />
                <Redirect path="/users" to="/login-register" />
                <Redirect path="/photoupload" to="/login-register" />
                <Redirect path="/activityfeed" to="/login-register" />
                <Redirect path="/" to="/login-register" />
              </Switch>
              
            }
          </Paper>
        </Grid>
      </Grid>
      </div>
    </HashRouter>
    );
  }
}


ReactDOM.render(
  <PhotoShare />,
  document.getElementById('photoshareapp'),
);
