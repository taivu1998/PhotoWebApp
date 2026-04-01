import React from 'react';
import {
  Typography,
}
from '@material-ui/core';
import axios from 'axios';
import './ActivityFeed.css';
import Activity from '../helperComponents/activity/Activity';

/**
 * Define ActivityFeed, a React componment of CS142 project #8.
 */
class ActivityFeed extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      activities: undefined,
    }
  }

  getActivities() {
    let model = axios.get("/recentActivities");
    model.then(output => this.setState({activities: output.data}))
         .catch(error => {
           if (error.response) console.log(error.response);
         });
  }

  componentDidMount() {
    this.getActivities();
    this.props.onCurrentView("Activity Feed");
  }

  componentDidUpdate(prevProps) {
    if (this.props.newActivityAddedFlipped !== prevProps.newActivityAddedFlipped) {
      this.getActivities();
    }
  }

  render() {
    let listActivities = [];
    if (this.state.activities !== undefined) {
      for (let i = 0; i < this.state.activities.length; ++i) {
        listActivities.push(
          <div key={this.state.activities[i]._id || i} className="cs142-activityFeed-activity">
            <Activity activity={this.state.activities[i]} type="activity-feed"/>
          </div>
        );
      }
    }

    return (
      <div className="cs142-activityFeed-container">
        <Typography variant="h4" color="secondary" style={{marginTop: "10px", marginBottom: "10px"}}>
          Activity Feed
        </Typography>
        {listActivities}
      </div>
    );
  }
}

export default ActivityFeed;
