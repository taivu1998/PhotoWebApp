import React from 'react';
import axios from 'axios';
import './LastActivity.css';
import Activity from '../activity/Activity';

/**
 * Define LastActivity, a healper React componment of CS142 project #8.
 */
class LastActivity extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        activity: undefined,
      };
    }

    getLastActivity() {
      let url = "/lastActivity/" + this.props.user._id;
      let model = axios.get(url);
      model.then(output => this.setState({activity: output.data}))
           .catch(error => {
             if (error.response) console.log(error.response);
           });
    }

    componentDidMount() {
      this.getLastActivity();
    }

    componentDidUpdate(prevProps) {
      if (this.props.newActivityAddedFlipped !== prevProps.newActivityAddedFlipped ||
          this.props.user._id !== prevProps.user._id) {
        this.getLastActivity();
      }
    }
  
    render() {
      return (
        <div className="cs142-lastActivity-container" style={{width: "100%"}}>
          {this.state.activity && 
            <Activity activity={this.state.activity} type="activity-user-list"/>
          }
        </div>
      );
    }
  }
  
  export default LastActivity;
