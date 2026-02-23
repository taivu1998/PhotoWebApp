import React from 'react';
import {
  Button
} from '@material-ui/core';
import './userLink.css';
import { HashRouter, Link } from "react-router-dom";

/**
 * Define UserLink, a healper React componment of CS142 project #8.
 * UserLink represents a link to UserDetail page.
 */
class UserLink extends React.Component {
    constructor(props) {
      super(props);
    }

    handleNewUserInfo = () => {
      let name = this.props.user.first_name + " " + this.props.user.last_name;
      this.props.onNewUserInfo(name, "Details");
    }
  
    render() {
      let name = this.props.user.first_name + " " + this.props.user.last_name;
      let link = "/users/" + this.props.user._id;
      return (
        <div className="cs142-userLink-container">
          <Button color="primary" onClick={this.handleNewUserInfo} >
            <HashRouter>
              {this.props.user._id === this.props.loggedInUserId ?
                <Link to={link} className="cs142-userLink-link-loggedIn">{name}</Link>
                :
                <Link to={link} className="cs142-userLink-link">{name}</Link>
              }
            </HashRouter>
          </Button>
        </div>
      );
    }
  }
  
  export default UserLink;