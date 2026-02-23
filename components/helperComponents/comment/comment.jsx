import React from 'react';
import {
  Typography,
  Card,
  CardContent,
} from '@material-ui/core';
import './comment.css';
import UserLink from '../userLink/UserLink';

/**
 * Define Comment, a healper React componment of CS142 project #8.
 * Comment displays all comments for a user.
 */
class Comment extends React.Component {
    constructor(props) {
      super(props);
    }
  
    render() {
      return (
        <div>
          <Card style={{ backgroundColor: "#FFF0F5"}}>
            <CardContent>
              <UserLink user={this.props.comment.user} onNewUserInfo={this.props.onNewUserInfo} />
              <Typography variant="body1">
                {this.props.comment.date_time}
              </Typography>
              <Typography variant="body2">
                {this.props.comment.comment}
              </Typography>
            </CardContent>
          </Card>
        </div>
      );
    }
  }
  
  export default Comment;