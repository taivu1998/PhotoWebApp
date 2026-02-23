import React from 'react';
import './loginRegister.css';
import LoginForm from '../helperComponents/loginForm/LoginForm';
import RegisterForm from '../helperComponents/registerForm/RegisterForm';

/**
 * Define LoginRegister, a React componment of CS142 project #8.
 */
class LoginRegister extends React.Component {
  constructor(props) {
    super(props);
  }

  componentDidMount() {
    this.props.onCurrentView("Login Register");
  }

  render() {
    return (
      <div className="cs142-loginRegister-container">
        <LoginForm 
          onLoggedInUserInfo={this.props.onLoggedInUserInfo}
          onNewActivityAdded={this.props.onNewActivityAdded}
        />
        <RegisterForm onNewActivityAdded={this.props.onNewActivityAdded} />
      </div>
    );
  }
}

export default LoginRegister;
