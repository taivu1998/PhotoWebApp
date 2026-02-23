import React from 'react';
import {
  Button
} from '@material-ui/core';
import PhotoAlbumIcon from '@material-ui/icons/PhotoAlbum';
import './photoLink.css';
import { HashRouter, Link } from "react-router-dom";

/**
 * Define PhotoLink, a healper React componment of CS142 project #8.
 * PhotoLink represents a link to UserPhotos page.
 */
class PhotoLink extends React.Component {
    constructor(props) {
      super(props);
    }

    handleNewUserInfo = () => {
      let name = this.props.user.first_name + " " + this.props.user.last_name;
      this.props.onNewUserInfo(name, "Photos");
    }
  
    render() {
      let link = "/photos/" + this.props.user._id;
      return (
        <div className="cs142-photoLink-container">
          <Button variant="outlined" color="primary" onClick={this.handleNewUserInfo} startIcon={<PhotoAlbumIcon />}>
            <HashRouter>
              <Link to={link} className="cs142-photoLink-link">Photos</Link>
            </HashRouter>
          </Button>
        </div>
      );
    }
  }
  
  export default PhotoLink;