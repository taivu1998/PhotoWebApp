import React from 'react';
import {
  Typography,
  Card,
  CardContent,
} from '@material-ui/core';
import AccountCircleIcon from '@material-ui/icons/AccountCircle';
import axios from 'axios';
import './Activity.css';

/**
 * Define Activity, a healper React componment of CS142 project #8.
 */
class Activity extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        userName: undefined,
      };
    }

    componentDidMount() {
      this.updateUserName();
    }

    componentDidUpdate(prevProps) {
      if (prevProps.activity.user_id !== this.props.activity.user_id) {
        this.updateUserName();
      }
    }

    updateUserName = () => {
      let url = "/user/" + this.props.activity.user_id;
      let model = axios.get(url);
      model.then(output => {
        let user = output.data;
        this.setState({userName: user.first_name + " " + user.last_name});
      })
      .catch(error => {
        if (error.response) console.log(error.response);
      });
    }
  
    render() {
      let activityTextSize = this.props.type === "activity-feed" ? "h6" : "caption";
      let activityIconSize = this.props.type === "activity-feed" ? "large" : "small";
      let containPhoto = Boolean(this.props.activity.photo_file_name) &&
                         (this.props.activity.activity_type === "A comment added." || 
                         this.props.activity.activity_type === "A photo upload.");
      let activitDatetimeSize = this.props.type === "activity-feed" ? "20px" : "10px";
      let actorName = this.state.userName || "A user";

      let caption = actorName + " did something.";
      if (this.props.activity.activity_type === "User logging in.") {
        caption = actorName + " logged in.";
      } else if (this.props.activity.activity_type === "User logging out.") {
        caption = actorName + " logged out.";
      } else if (this.props.activity.activity_type === "User registering.") {
        caption = actorName + " registered a new account.";
      } else if (this.props.activity.activity_type === "A photo upload.") {
        caption = actorName + " uploaded a new photo.";
      } else if (this.props.activity.activity_type === "A comment added.") {
        caption = actorName + " commented on " + (this.props.activity.photo_user_name || "a user's") + "\'s photo.";
      }

      return (
        <div className="cs142-activity-container">
          <Card style={{ backgroundColor: "#F8F8FF"}} className="cs142-activity-card">

            <div className="cs142-activity-leftPart">
              <CardContent>
                <Typography variant={activityTextSize} align="left">
                  {caption}
                </Typography>
              </CardContent>
            </div>
              
            <div className="cs142-activity-rightPart">
              <figure className="cs142-activity-thumbnail-figure">
                {containPhoto?
                <img 
                  src={"/images/" + this.props.activity.photo_file_name} 
                  className="cs142-activity-thumbnail-img"
                  alt="Activity thumbnail"
                />
                :
                <AccountCircleIcon 
                  fontSize={activityIconSize}
                />
                }
                <figcaption className="cs142-activity-thumbnail-figcaption" style={{fontSize: activitDatetimeSize}}>
                  {this.props.activity.date_time}
                </figcaption>
              </figure>
            </div>

          </Card>
        </div>
      );
    }
  }
  
  export default Activity;
