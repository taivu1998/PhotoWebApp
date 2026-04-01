import React from 'react';
import {
  Button,
  FormControl,
  FormLabel,
  FormControlLabel,
  RadioGroup,
  Radio,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Checkbox,
  Divider,
  Snackbar,
} from '@material-ui/core';
import { Alert, AlertTitle } from '@material-ui/lab';
import AttachFileIcon from '@material-ui/icons/AttachFile';
import CloudUploadIcon from '@material-ui/icons/CloudUpload';
import axios from 'axios';
import './PhotoUpload.css';

/**
 * Define PhotoUpload, a React componment of CS142 project #8.
 * When a user is logged in, TopBar display three buttons:
 *      Logout: Allow the user to logout.
 *      Add Photo: Upload the user's choosen photo.
 *      Choose Files: Choose a photo to upload.
 */
class PhotoUpload extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      addVisibilityList: "No",
      userIdToName: undefined,
      userIdsVisible: undefined,
      photoUploadStatus: undefined,
    }
  }

  getUserData() {
    let model = axios.get("/user/list");
    model.then(output => {
      let userData = output.data;
      let userIdToName = userData.reduce((acc, cur) => {
        acc[cur._id] = cur.first_name + " " + cur.last_name;
        return acc;
      }, {});
      delete userIdToName[this.props.loggedInUserId];

      let userIds = Object.keys(userIdToName);
      let userIdsVisible = userIds.reduce((acc, cur) => {
        acc[cur] = false;
        return acc;
      }, {});

      this.setState({
        userIdToName: userIdToName,
        userIdsVisible: userIdsVisible,
      });
    })
    .catch(error => {
      if (error.response) console.log(error.response);
    });
  }

  componentDidMount() {
    this.getUserData();
    this.props.onCurrentView("Photo Upload");
  }

  // This function is called when user presses Add Photo button to upload the new image.
  handleAddPhotoButtonClicked = (event) => {
    event.preventDefault();
    if (this.uploadInput.files.length > 0) {
      let visibilityList = [];
      let useVisibilityList = this.state.addVisibilityList === "Yes";
      if (useVisibilityList) {
        let userIds = Object.keys(this.state.userIdsVisible);
        visibilityList = userIds.filter(userId => this.state.userIdsVisible[userId]);
      }

      // Create a DOM form and add the file to it under the name uploadedphoto.
      const domForm = new FormData();
      domForm.append("uploadedphoto", this.uploadInput.files[0]);
      domForm.append("useVisibilityList", useVisibilityList);
      domForm.append("visibilityList", JSON.stringify(visibilityList));

      let model = axios.post("/photos/new", domForm);
      model.then(() => {
        let resetUserIdsVisible = this.state.userIdsVisible;
        if (resetUserIdsVisible !== undefined) {
          resetUserIdsVisible = Object.keys(resetUserIdsVisible).reduce((acc, cur) => {
            acc[cur] = false;
            return acc;
          }, {});
        }

        if (this.uploadInput) {
          this.uploadInput.value = "";
        }

        this.setState({
          addVisibilityList: "No",
          userIdsVisible: resetUserIdsVisible,
          photoUploadStatus: "Success.",
        });
        this.props.onNewPhotoUploaded();
        this.props.onNewActivityAdded();
      })
      .catch(error => {
        console.log(`POST ERR: ${error}`);
        if (error.response) {
          this.setState({
            photoUploadStatus: error.response.data,
          });
        }
      });
    } else {
      this.setState({
        photoUploadStatus: "Missing file.",
      });
    }
  }

  handleRadioChange = (event) => {
    this.setState({
      addVisibilityList: event.target.value,
    });
  }

  handleButtonToggle = (userId) => () => {
    let userIdsVisible = {...this.state.userIdsVisible};
    userIdsVisible[userId] = !userIdsVisible[userId];
    this.setState({
      userIdsVisible: userIdsVisible,
    });
  }

  handleAlertClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
  };

  render() {
    let listUsers = [];
    if (this.state.userIdToName !== undefined && this.state.userIdsVisible !== undefined) {
      let userIds = Object.keys(this.state.userIdToName);
      for (let i = 0; i < userIds.length; ++i) {
        listUsers.push(
          <div key={i}>
            <ListItem dense button onClick={this.handleButtonToggle(userIds[i])}>
              <ListItemIcon>
                <Checkbox
                  checked={this.state.userIdsVisible[userIds[i]]}
                  inputProps={{ 'aria-label': 'primary checkbox' }}
                />
              </ListItemIcon>
              <ListItemText primary={this.state.userIdToName[userIds[i]]} />
            </ListItem>
            <Divider />
          </div>
        );
      }
    }

    return (
      <div className="cs142-photoUpload-container">
        
        <input 
          id="cs142-photoUpload-choosePhotoButton"
          type="file" accept="image/*" 
          multiple 
          ref={(domFileRef) => { this.uploadInput = domFileRef; }} 
        />
        <label htmlFor="cs142-photoUpload-choosePhotoButton">
          <Button 
            variant="contained"
            color="secondary"
            component="span"
            startIcon={<AttachFileIcon />}
            style={{margin: "10px"}}
          >
            Choose A File
          </Button>
        </label>

        <FormControl component="fieldset" style={{margin: "10px"}}>
          <FormLabel component="legend" style={{margin: "10px"}}>Do you want to specify a visibility list?</FormLabel>
          <RadioGroup 
            aria-label="visibility" 
            name="visibility" 
            value={this.state.addVisibilityList} 
            onChange={this.handleRadioChange}
          >
            <FormControlLabel value="Yes" control={<Radio />} label="Yes" />
            <FormControlLabel value="No" control={<Radio />} label="No" />
          </RadioGroup>
        </FormControl>

        {this.state.addVisibilityList === "Yes" &&
          <FormControl component="fieldset" style={{margin: "10px"}}>
            <FormLabel component="legend" style={{margin: "10px"}}>Select users who can see your new photo.</FormLabel>
              <List>
                <Divider />
                {listUsers}
              </List>
          </FormControl>
        }

        <Button 
          variant="contained"
          color="secondary"
          onClick={this.handleAddPhotoButtonClicked}
          startIcon={<CloudUploadIcon />}
          style={{margin: "10px"}}
        >
          Upload Photo
        </Button>
        
        <Snackbar 
          open={this.state.photoUploadStatus === "Success."} 
          autoHideDuration={5000} 
          style={{textAlign: "left"}}
        >
          <Alert variant="filled" severity="success">
            <AlertTitle>Success</AlertTitle>
            Your photo was sucessfully uploaded.
          </Alert>
        </Snackbar>
        <Snackbar 
          open={this.state.photoUploadStatus === "You're not logged in."} 
          autoHideDuration={5000} 
          style={{textAlign: "left"}}
        >
          <Alert variant="filled" severity="error">
            <AlertTitle>Error</AlertTitle>
            You were not logged in. Please login.
          </Alert>
        </Snackbar>
        <Snackbar 
          open={this.state.photoUploadStatus === "Missing file."} 
          autoHideDuration={5000} 
          style={{textAlign: "left"}}
        >
          <Alert variant="filled" severity="error">
            <AlertTitle>Error</AlertTitle>
            Photo was missing. Please try again.
          </Alert>
        </Snackbar>
        <Snackbar 
          open={this.state.photoUploadStatus === "Invalid photo file."} 
          autoHideDuration={5000} 
          style={{textAlign: "left"}}
        >
          <Alert variant="filled" severity="error">
            <AlertTitle>Error</AlertTitle>
            Photo was invalid. Please try again.
          </Alert>
        </Snackbar>
        <Snackbar 
          open={this.state.photoUploadStatus === "Failed to upload photo."} 
          autoHideDuration={5000} 
          style={{textAlign: "left"}}
        >
          <Alert variant="filled" severity="error">
            <AlertTitle>Error</AlertTitle>
            An error occurred. Please try again.
          </Alert>
        </Snackbar>
        <Snackbar 
          open={this.state.photoUploadStatus === "Invalid visibility settings."} 
          autoHideDuration={5000} 
          style={{textAlign: "left"}}
        >
          <Alert variant="filled" severity="error">
            <AlertTitle>Error</AlertTitle>
            Visibility settings were invalid. Please review them and try again.
          </Alert>
        </Snackbar>

      </div>
    );
  }
}

export default PhotoUpload;
