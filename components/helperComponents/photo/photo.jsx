import React from 'react';
import {
  Typography,
  Card,
  CardContent,
  CardMedia,
  TextField,
  Button
} from '@material-ui/core';
import AddCommentIcon from '@material-ui/icons/AddComment';
import axios from 'axios';
import './photo.css';
import Comment from '../comment/Comment';

/**
 * Define Photo, a healper React componment of CS142 project #8.
 * Photo displays all photos and comments for a user.
 */
class Photo extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        newComment: "",
      };
    }

    handleCommentBoxTextField = (event) => {
      this.setState({newComment: event.target.value});
    }

    handleCommentSubmit = (event) => {
      event.preventDefault();

      const comment = this.state.newComment.trim();
      if (comment === "") {
        return;
      }

      let url = "/commentsOfPhoto/" + this.props.photo._id;
      let body = {
        comment: comment,
      };
      let model = axios.post(url, body);
      model.then(() => {
        this.setState({newComment: ""});
        this.props.onNewComment();
        this.props.onNewActivityAdded();
      })
      .catch(error => {
        if (error.response) console.log(error.response);
      });
    }
  
    render() {
      let link = "/images/" + this.props.photo.file_name;
      let comments = this.props.photo.comments;
      let listComments = [];
      if (comments !== undefined) {
        for (let i = 0; i < comments.length; ++i) {
          listComments.push(
            <div key={i}>
              <Comment comment={comments[i]} onNewUserInfo={this.props.onNewUserInfo} />
            </div>
          );
        }
      }

      return (
        <div className="cs142-photo-container">
          <Card style={{ backgroundColor: "#F0FFF0"}}>
            
            <CardMedia component="img" image={link} alt="Uploaded user photo" />
            <CardContent>
              <Typography variant="h5" color="textSecondary">
                Date Time: {this.props.photo.date_time}
              </Typography>
            </CardContent>
            {listComments}

            <form noValidate autoComplete="off" style={{width: "92%", margin: "20px"}} onSubmit={this.handleCommentSubmit}>
              <TextField 
                className="cs142-photo-commentBox" 
                label="New comment" 
                // defaultValue=""
                value={this.state.newComment}
                variant="outlined" 
                color="secondary"
                fullWidth
                margin="normal"
                onChange={this.handleCommentBoxTextField}
                style={{margin: "10px"}}
              />
              <Button 
                className="cs142-photo-commentSubmit" 
                variant="contained" 
                color="secondary"
                size="large"
                type="submit"
                // fullWidth
                startIcon={<AddCommentIcon />}
                style={{margin: "10px"}}
              >
                Add
              </Button>
            </form>

          </Card>
        </div>
      );
    }
  }
  
  export default Photo;
