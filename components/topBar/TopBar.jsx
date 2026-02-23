import React from 'react';
import {
  AppBar, 
  Toolbar, 
  Typography,
  Button,
} from '@material-ui/core';
import CloudUploadIcon from '@material-ui/icons/CloudUpload';
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import { HashRouter, Link } from "react-router-dom";
import axios from 'axios';
import './TopBar.css';

/**
 * Define TopBar, a React componment of CS142 project #8.
 * When a user is logged in, TopBar display three buttons:
 *      Logout: Allow the user to logout.
 *      Activities: Redirect to the view of recent activities.
 *      Add Photo: Redirect to a view for uploading photos.
 */
class TopBar extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      version: undefined,
    }
  }

  componentDidMount() {
    let model = axios.get("/test/info");
    model.then(output => this.setState({version: output.data.__v}))
         .catch(error => {
           if (error.response) console.log(error.response);
         });
  }

  handleLogoutButtonClick = () => {
    let model = axios.post("/admin/logout");
    model.then(() => {
      this.props.onLoggedOut();
      this.props.onNewActivityAdded();
    })
    .catch(error => {
      if (error.response) console.log(error.response);
    });
  }

  render() {
    let userInfo = "";
    if (this.props.currentView === "Activity Feed") {
      userInfo = "Activity Feed";
    } else if (this.props.currentView === "User List") {
      userInfo = "User List";
    } else if (this.props.currentView === "Photo Upload") {
      userInfo = "Photo Upload";
    } else if (this.props.currentView === "Login Register") {
      userInfo = "Login Register";
    } else {
      userInfo = this.props.userName !== "" ? this.props.userName + ", " + this.props.displayMode : "";
    }
    if (this.state.version !== undefined && (userInfo === "" || userInfo === "Login Register")) {
      userInfo = "Version " + this.state.version;
    }

    return (
      <AppBar className="cs142-topbar-appBar" position="absolute">
        <Toolbar className="cs142-topbar-toolBar">
          <Typography variant="h5" color="inherit">
              Tai Vu
          </Typography>

          {
            this.props.userIsLoggedIn ?

            <div className="cs142-topbar-loginText">
              <Typography variant="h5" color="inherit" style={{marginLeft: "10px", marginRight: "10px"}}>
                Hi, {this.props.loggedInUserFirstName}!
              </Typography>
              <Button 
                variant="contained"
                color="secondary"
                startIcon={<CloudUploadIcon />}
                style={{marginLeft: "10px", marginRight: "10px", maxHeight: "50px"}}
              >
                <HashRouter>
                  <Link to="/activityfeed" className="cs142-topbar-link">
                    Activities
                  </Link>
                </HashRouter>
              </Button>
              <Button 
                variant="contained" 
                color="secondary"
                onClick={this.handleLogoutButtonClick}
                startIcon={<ExitToAppIcon />}
                style={{marginLeft: "10px", marginRight: "10px", maxHeight: "50px"}}
              >
                Logout
              </Button>
              <Button 
                variant="contained"
                color="secondary"
                startIcon={<CloudUploadIcon />}
                style={{marginLeft: "10px", marginRight: "10px", maxHeight: "50px"}}
              >
                <HashRouter>
                  <Link to="/photoupload" className="cs142-topbar-link">
                    Add Photo
                  </Link>
                </HashRouter>
              </Button>
            </div>

            :

            <Typography variant="h5" color="inherit">
              Please Login
            </Typography>
          }
          
          <Typography variant="h5" color="inherit">
              {userInfo}
          </Typography>
        </Toolbar>
      </AppBar>
    );
  }
}

export default TopBar;
