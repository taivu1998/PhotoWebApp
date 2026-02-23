import React from 'react';
import axios from 'axios';
import './userPhotos.css';
import Photo from '../helperComponents/photo/Photo';

/**
 * Define UserPhotos, a React componment of CS142 project #8.
 */
class UserPhotos extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      photos: undefined,
    }
  }

  updatePhotos() {
    let url = "/photosOfUser/" + this.props.match.params.userId;
    let model = axios.get(url);
    model.then(output => {
      this.setState({photos: output.data});
      if (this.state.photos !== undefined) {
        this.updateUser();
      }
    })
    .catch(error => {
      if (error.response) console.log(error.response);
    });
  }

  updateUser() {
    let url = "/user/" + this.props.match.params.userId;
    let model = axios.get(url);
    model.then(output => {
      let name = output.data.first_name + " " + output.data.last_name;
      this.props.onNewUserInfo(name, "Photos");
    })
    .catch(error => {
      if (error.response) console.log(error.response);
    });
  }
  
  componentDidMount() {
    this.updatePhotos();
    this.props.onCurrentView("User Photo");
  }

  componentDidUpdate(prevProps) {
    if (this.props.match.params.userId !== prevProps.match.params.userId ||
        this.props.newPhotoUploadedFlipped !== prevProps.newPhotoUploadedFlipped) {
      this.updatePhotos();
      this.props.onCurrentView("User Photo");
    }
  }

  render() {
    let listPhotos = [];
    if (this.state.photos !== undefined) {
      for (let i = 0; i < this.state.photos.length; ++i) {
        listPhotos.push(
          <div key={i}>
            <Photo 
              photo={this.state.photos[i]} 
              onNewUserInfo={this.props.onNewUserInfo} 
              onNewComment={() => this.updatePhotos()}
              onNewActivityAdded={this.props.onNewActivityAdded}
            />
          </div>
        );
      }
    }
    
    return (
      <div className="cs142-userPhotos-container">
        {listPhotos}
      </div>
    );
  }
}

export default UserPhotos;
