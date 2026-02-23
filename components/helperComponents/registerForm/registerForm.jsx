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
import './registerForm.css';

/**
 * Define RegisterForm, a React componment of CS142 project #8.
 * RegisterForm displays the register section of the LoginRegister component.
 */
class RegisterForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      registerLoginName: undefined,
      registerPassword: undefined,
      registerConfirmPassword: undefined,
      registerFirstName: undefined,
      registerLastName: undefined,
      registerLocation: undefined,
      registerOccupation: undefined,
      registerDescription: undefined,
      registerStatus: undefined,
    }
  }

  handleUsernameTextField = (event) => {
    this.setState({registerLoginName: event.target.value});
  }

  handlePasswordTextField = (event) => {
    this.setState({registerPassword: event.target.value});
  }

  handleConfirmPasswordTextField = (event) => {
    this.setState({registerConfirmPassword: event.target.value});
  }

  getErrorConfirmPasswordTextField = () => {
    if (this.state.registerConfirmPassword == undefined) return false;
    return this.state.registerConfirmPassword === "" || 
           this.state.registerConfirmPassword !== this.state.registerPassword;
  }

  getHelperTextConfirmPasswordTextField = () => {
    if (this.state.registerConfirmPassword == undefined) return "* Required";
    if (this.state.registerConfirmPassword === "") return "Invalid Password";
    if (this.state.registerConfirmPassword !== this.state.registerPassword) return "Passwords Don't Match";
    return "";
  }

  handleFirstNameTextField = (event) => {
    this.setState({registerFirstName: event.target.value});
  }

  handleLastNameTextField = (event) => {
    this.setState({registerLastName: event.target.value});
  }

  handleLocationTextField = (event) => {
    this.setState({registerLocation: event.target.value});
  }

  handleOccupationTextField = (event) => {
    this.setState({registerOccupation: event.target.value});
  }

  handleDescriptionTextField = (event) => {
    this.setState({registerDescription: event.target.value});
  }

  handleRegisterButtonClick = () => {
    if (this.state.registerConfirmPassword !== this.state.registerPassword) {
      this.setState({
        registerLoginName: undefined,
        registerPassword: undefined,
        registerConfirmPassword: undefined,
        registerFirstName: undefined,
        registerLastName: undefined,
        registerLocation: undefined,
        registerOccupation: undefined,
        registerDescription: undefined,
        registerStatus: "Passwords unmatched.",
      });
      return;
    }

    let body = {
      login_name: this.state.registerLoginName,
      password: this.state.registerPassword,
      first_name: this.state.registerFirstName,
      last_name: this.state.registerLastName,
      location: this.state.registerLocation,
      occupation: this.state.registerOccupation,
      description: this.state.registerDescription,
    };

    let model = axios.post("/user", body);
    model.then(() => {
      this.setState({
        registerLoginName: undefined,
        registerPassword: undefined,
        registerConfirmPassword: undefined,
        registerFirstName: undefined,
        registerLastName: undefined,
        registerLocation: undefined,
        registerOccupation: undefined,
        registerDescription: undefined,
        registerStatus: "Success.",
      });
      this.props.onNewActivityAdded();
    })
    .catch(error => {
      this.setState({
        registerLoginName: undefined,
        registerPassword: undefined,
        registerConfirmPassword: undefined,
        registerFirstName: undefined,
        registerLastName: undefined,
        registerLocation: undefined,
        registerOccupation: undefined,
        registerDescription: undefined,
        registerStatus: undefined,
      });
      if (error.response) {
        this.setState({
          registerStatus: error.response.data,
        });
      }
    });
  }

  render() {
    return (
      <div className="cs142-loginForm-container">
        <Typography variant="h4" color="secondary">
          Register a New Account
        </Typography>
        <form noValidate autoComplete="off" style={{width: "50%", margin: "auto"}}>

          <TextField 
            className="cs142-loginForm-loginUsername" 
            label="Username" 
            value={this.state.registerLoginName !== undefined ? this.state.registerLoginName : ""}
            variant="outlined" 
            fullWidth
            margin="normal"
            error={this.state.registerLoginName === ""}
            helperText={this.state.registerLoginName === "" ? "Invalid Username" : "* Required"}
            onChange={this.handleUsernameTextField}
          />
          <TextField 
            className="cs142-loginForm-loginPassword" 
            label="Password" 
            value={this.state.registerPassword !== undefined ? this.state.registerPassword : ""}
            variant="outlined" 
            fullWidth
            margin="normal"
            type="password"
            error={this.state.registerPassword === ""}
            helperText={this.state.registerPassword === "" ? "Invalid Password" : "* Required"}
            onChange={this.handlePasswordTextField}
          />
          <TextField 
            className="cs142-loginForm-loginPassword" 
            label="Confirm Password" 
            value={this.state.registerConfirmPassword !== undefined ? this.state.registerConfirmPassword : ""}
            variant="outlined" 
            fullWidth
            margin="normal"
            type="password"
            error={this.getErrorConfirmPasswordTextField()}
            helperText={this.getHelperTextConfirmPasswordTextField()}
            onChange={this.handleConfirmPasswordTextField}
          />
          <TextField 
            className="cs142-loginForm-loginUsername" 
            label="First Name" 
            value={this.state.registerFirstName !== undefined ? this.state.registerFirstName : ""}
            variant="outlined" 
            fullWidth
            margin="normal"
            error={this.state.registerFirstName === ""}
            helperText={this.state.registerFirstName === "" ? "Invalid First Name" : "* Required"}
            onChange={this.handleFirstNameTextField}
          />
          <TextField 
            className="cs142-loginForm-loginUsername" 
            label="Last Name" 
            value={this.state.registerLastName !== undefined ? this.state.registerLastName : ""}
            variant="outlined" 
            fullWidth
            margin="normal"
            error={this.state.registerLastName === ""}
            helperText={this.state.registerLastName === "" ? "Invalid Last Name" : "* Required"}
            onChange={this.handleLastNameTextField}
          />
          <TextField 
            className="cs142-loginForm-loginUsername" 
            label="Location" 
            value={this.state.registerLocation !== undefined ? this.state.registerLocation : ""}
            variant="outlined" 
            fullWidth
            margin="normal"
            onChange={this.handleLocationTextField}
          />
          <TextField 
            className="cs142-loginForm-loginUsername" 
            label="Occupation" 
            value={this.state.registerOccupation !== undefined ? this.state.registerOccupation : ""}
            variant="outlined" 
            fullWidth
            margin="normal"
            onChange={this.handleOccupationTextField}
          />
          <TextField 
            className="cs142-loginForm-loginUsername" 
            label="Description" 
            value={this.state.registerDescription !== undefined ? this.state.registerDescription : ""}
            variant="outlined" 
            fullWidth
            margin="normal"
            multiline
            onChange={this.handleDescriptionTextField}
          />
          <Button 
            className="cs142-loginForm-loginSubmit" 
            variant="contained" 
            color="primary"
            size="large"
            type="submit"
            fullWidth
            onClick={this.handleRegisterButtonClick}
            style={{marginTop: "20px", marginBottom: "20px"}}
          >
            Register Me
          </Button>

          <Snackbar 
            open={this.state.registerStatus === "Success."} 
            autoHideDuration={5000} 
            style={{textAlign: "left"}}
          >
            <Alert variant="filled" severity="success">
              <AlertTitle>Success</AlertTitle>
              You were sucessfully registered. Please login.
            </Alert>
          </Snackbar>
          <Snackbar 
            open={this.state.registerStatus === "Login name existed."} 
            autoHideDuration={5000} 
            style={{textAlign: "left"}}
          >
            <Alert variant="filled" severity="error">
              <AlertTitle>Error</AlertTitle>
              Username already existed. If that was you, please login. Otherwise, please choose another username.
            </Alert>
          </Snackbar>
          <Snackbar 
            open={this.state.registerStatus === "Invalid inputs."} 
            autoHideDuration={5000} 
            style={{textAlign: "left"}}
          >
            <Alert variant="filled" severity="error">
              <AlertTitle>Error</AlertTitle>
              Inputs were invalid. Please try again.
            </Alert>
          </Snackbar>
          <Snackbar 
            open={this.state.registerStatus === "Failed to register."} 
            autoHideDuration={5000} 
            style={{textAlign: "left"}}
          >
            <Alert variant="filled" severity="error">
              <AlertTitle>Error</AlertTitle>
              An error occurred. Please try again.
            </Alert>
          </Snackbar>
          <Snackbar 
            open={this.state.registerStatus === "Passwords unmatched."} 
            autoHideDuration={5000} 
            style={{textAlign: "left"}}
          >
            <Alert variant="filled" severity="error">
              <AlertTitle>Error</AlertTitle>
              The two passwords didn't match. Please try again.
            </Alert>
          </Snackbar>

        </form>
      </div>
    );
  }
}

export default RegisterForm;
