import React from 'react';
import {
  Typography
} from '@material-ui/core';
import axios from 'axios';
import { HashRouter, Link } from "react-router-dom";
import './userDetail.css';
import PhotoLink from '../helperComponents/photoLink/PhotoLink';

/**
 * Define UserDetail, a React componment of CS142 project #8.
 */
class UserDetail extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      user: undefined,
      mostRecentPhoto: undefined,
      photoWithMostComment: undefined,
    }
  }

  updateUser() {
    let url = "/user/" + this.props.match.params.userId;
    let model = axios.get(url);
    model.then(output => {
      this.setState({user: output.data});
      if (this.state.user !== undefined) {
        let name = this.state.user.first_name + " " + this.state.user.last_name;
        this.props.onNewUserInfo(name, "Details");
      }
    })
    .catch(error => {
      if (error.response) console.log(error.response);
    });
  }

  updateMostRecentPhoto() {
    let url = "/mostRecentPhoto/" + this.props.match.params.userId;
    let model = axios.get(url);
    model.then(output => {
      this.setState({mostRecentPhoto: output.data});
    })
    .catch(error => {
      if (error.response) console.log(error.response);
    });
  }

  updatePhotoWithMostComments() {
    let url = "/photoWithMostComment/" + this.props.match.params.userId;
    let model = axios.get(url);
    model.then(output => {
      this.setState({photoWithMostComment: output.data});
    })
    .catch(error => {
      if (error.response) console.log(error.response);
    });
  }
  
  componentDidMount() {
    this.updateUser();
    this.updateMostRecentPhoto();
    this.updatePhotoWithMostComments();
    this.props.onCurrentView("User Detail");
  }

  componentDidUpdate(prevProps) {
    if (this.props.match.params.userId !== prevProps.match.params.userId) {
      this.updateUser();
      this.updateMostRecentPhoto();
      this.updatePhotoWithMostComments();
      this.props.onCurrentView("User Detail");
    }
  }

  render() {
    return (
      <div className="cs142-userDetail-container">
        {this.state.user !== undefined && 
          <div>
            <Typography variant="h5">User ID: {this.state.user._id}</Typography>
            <Typography variant="h5">First Name: {this.state.user.first_name}</Typography>
            <Typography variant="h5">Last Name: {this.state.user.last_name}</Typography>
            <Typography variant="h5">Location: {this.state.user.location}</Typography>
            <Typography variant="h5">Occupation: {this.state.user.occupation}</Typography>
            <Typography variant="h5">Description: {this.state.user.description}</Typography>
            <PhotoLink user={this.state.user} onNewUserInfo={this.props.onNewUserInfo} />

            {this.state.mostRecentPhoto &&
              <div>
                <Typography variant="body1" style={{marginTop: "30px", marginBottom: "20px"}}>
                  Most Recently Uploaded Photo: 
                </Typography>
                <figure className="cs142-userDetail-thumbnail-figure">
                  <HashRouter>
                    <Link to={"/photos/" + this.state.mostRecentPhoto.user_id} className="cs142-userDetail-link">
                      <img 
                        src={"/images/" + this.state.mostRecentPhoto.file_name} 
                        className="cs142-userDetail-thumbnail-img"
                      />
                    </Link>
                  </HashRouter>
                  <figcaption className="cs142-userDetail-thumbnail-figcaption">
                    Date Time: {this.state.mostRecentPhoto.date_time}
                  </figcaption>
                </figure>
              </div>
            }

            {this.state.photoWithMostComment &&
              <div>
                <Typography variant="body1" style={{marginTop: "30px", marginBottom: "20px"}}>
                  Photo Containing The Most Comments: 
                </Typography>
                <figure className="cs142-userDetail-thumbnail-figure">
                  <HashRouter>
                    <Link to={"/photos/" + this.state.photoWithMostComment.user_id} className="cs142-userDetail-link">
                      <img 
                        src={"/images/" + this.state.photoWithMostComment.file_name} 
                        className="cs142-userDetail-thumbnail-img"
                      />
                    </Link>
                  </HashRouter>
                  <figcaption className="cs142-userDetail-thumbnail-figcaption">
                    Number of Comments: {this.state.photoWithMostComment.comments.length}
                  </figcaption>
                </figure>
              </div>
            }
            
          </div>
        }
      </div>
    );
  }
}

export default UserDetail;
