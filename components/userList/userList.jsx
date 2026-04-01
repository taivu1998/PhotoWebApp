import React from 'react';
import {
  Divider,
  List,
  ListItem,
  Typography,
}
from '@material-ui/core';
import axios from 'axios';
import './userList.css';
import UserLink from '../helperComponents/userLink/UserLink';
import LastActivity from '../helperComponents/lastActivity/LastActivity';

/**
 * Define UserList, a React componment of CS142 project #8.
 */
class UserList extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      users: undefined,
    }
  }

  getUserData() {
    let model = axios.get("/user/list");
    model.then(output => this.setState({users: output.data}))
         .catch(error => {
           if (error.response) console.log(error.response);
         });
  }

  componentDidMount() {
    this.getUserData();
    if (this.props.onCurrentView) {
      this.props.onCurrentView("User List");
    }
  }

  render() {
    let listUsers = [];
    if (this.state.users !== undefined) {
      for (let i = 0; i < this.state.users.length; ++i) {
        const user = this.state.users[i];

        listUsers.push(
          <div key={user._id}>
            <ListItem>
              <UserLink 
                user={user} 
                loggedInUserId={this.props.loggedInUserId}
                onNewUserInfo={this.props.onNewUserInfo} 
              />
            </ListItem>
            <ListItem>
              <LastActivity 
                newActivityAddedFlipped={this.props.newActivityAddedFlipped}
                user={user} 
              />
            </ListItem>
            <Divider />
          </div>
        );
        
      }
    }

    return (
      <div className="cs142-userList-container">
        <Typography variant="h4" color="secondary">
          List of Users
        </Typography>
        <List component="nav">
          <Divider />
          {listUsers}
        </List>
      </div>
    );
  }
}

export default UserList;
