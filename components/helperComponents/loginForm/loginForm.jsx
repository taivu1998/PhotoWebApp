import React from 'react';
import {
  TextField,
  Button,
  Typography,
  Snackbar,
}
from '@material-ui/core';
import { Alert, AlertTitle } from '@material-ui/lab';
import axios from 'axios';
import './loginForm.css';

/**
 * Define LoginForm, a React componment of CS142 project #8.
 * LoginForm displays the login section of the LoginRegister component.
 */
class LoginForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loggedinLoginName: undefined,
      loggedinPassword: undefined,
      loggedinStatus: undefined,
    }
  }

  handleUsernameTextField = (event) => {
    this.setState({loggedinLoginName: event.target.value});
  }

  handlePasswordTextField = (event) => {
    this.setState({loggedinPassword: event.target.value});
  }

  handleLoginButtonClick = () => {
    let body = {
      login_name: this.state.loggedinLoginName,
      password: this.state.loggedinPassword,
    };
    
    let model = axios.post("/admin/login", body);
    model.then(output => {
      let user = output.data;
      this.setState({
        loggedinLoginName: undefined,
        loggedinPassword: undefined,
        loggedinStatus: "Success.",
      });
      this.props.onLoggedInUserInfo(user._id, user.first_name);
      this.props.onNewActivityAdded();
    })
    .catch(error => {
      this.setState({
        loggedinLoginName: undefined,
        loggedinPassword: undefined,
        loggedinStatus: undefined,
      });
      if (error.response) {
        this.setState({
          loggedinStatus: error.response.data,
        })
      }
    });
  }

  render() {
    return (
      <div className="cs142-loginForm-container">
        <Typography variant="h4" color="secondary">
          Login to Your Account
        </Typography>
        <form noValidate autoComplete="off" style={{width: "50%", margin: "auto"}}>
          
          <TextField 
            className="cs142-loginForm-loginUsername" 
            label="Username" 
            value={this.state.loggedinLoginName !== undefined ? this.state.loggedinLoginName : ""}
            variant="outlined" 
            fullWidth
            margin="normal"
            error={this.state.loggedinLoginName === ""}
            helperText={this.state.loggedinLoginName === "" ? "Invalid Username" : "* Required"}
            onChange={this.handleUsernameTextField}
          />
          <TextField 
            className="cs142-loginForm-loginPassword" 
            label="Password" 
            value={this.state.loggedinPassword !== undefined ? this.state.loggedinPassword : ""}
            variant="outlined" 
            fullWidth
            margin="normal"
            type="password"
            error={this.state.loggedinPassword === ""}
            helperText={this.state.loggedinPassword === "" ? "Invalid Password" : "* Required"}
            onChange={this.handlePasswordTextField}
          />
          <Button 
            className="cs142-loginForm-loginSubmit" 
            variant="contained" 
            color="primary"
            size="large"
            type="submit"
            fullWidth
            onClick={this.handleLoginButtonClick}
            style={{marginTop: "20px", marginBottom: "20px"}}
          >
            Log In
          </Button>

          <Snackbar 
            open={this.state.loggedinStatus === "Success."} 
            autoHideDuration={5000} 
            style={{textAlign: "left"}}
          >
            <Alert variant="filled" severity="success">
              <AlertTitle>Success</AlertTitle>
              You were sucessfully logged in.
            </Alert>
          </Snackbar>
          <Snackbar 
            open={this.state.loggedinStatus === "Invalid inputs."} 
            autoHideDuration={5000} 
            style={{textAlign: "left"}}
          >
            <Alert variant="filled" severity="error">
              <AlertTitle>Error</AlertTitle>
              Inputs were invalid. Please try again.
            </Alert>
          </Snackbar>
          <Snackbar 
            open={this.state.loggedinStatus === "Missing user."} 
            autoHideDuration={5000} 
            style={{textAlign: "left"}}
          >
            <Alert variant="filled" severity="error">
              <AlertTitle>Error</AlertTitle>
              The username didn't exist. Please try again.
            </Alert>
          </Snackbar>
          <Snackbar 
            open={this.state.loggedinStatus === "Incorrect password."} 
            autoHideDuration={5000} 
            style={{textAlign: "left"}}
          >
            <Alert variant="filled" severity="error">
              <AlertTitle>Error</AlertTitle>
              The password was incorrect. Please try again.
            </Alert>
          </Snackbar>
          <Snackbar 
            open={this.state.loggedinStatus === "Failed to login."} 
            autoHideDuration={5000} 
            style={{textAlign: "left"}}
          >
            <Alert variant="filled" severity="error">
              <AlertTitle>Error</AlertTitle>
              An error occurred. Please try again.
            </Alert>
          </Snackbar>

        </form>
      </div>
    );
  }
}

export default LoginForm;
