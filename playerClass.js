

//player class notes


class Player{

  constructor({
    userNumber, 
    userName, 
    signupDate, 
    avatar, 
    email, 
    highScores=[], 
    level, 
    musicLevel, 
    sfxLevel, 
    dsFreePlayModal
}) {

    this.userNumber = userNumber; // unique identifier for each player derived from Firebase database
    this.userName = userName;
    this.signupDate = signupDate;
    this.avatar = avatar;
    this.email = email;
    this.highScores = highScores;
    this.level = level;
    this.musicLevel = musicLevel;
    this.sfxLevel = sfxLevel;
    this.dsFreePlayModal = dsFreePlayModal; // don't show again checkbox status for free play modal
}




  }
   


  


 //or using a grouped structure for better organization:


 class Player {
  constructor({
    identity = {},
    settings = {},
    progress = {}
  } = {}) {
    // Group 1: Identity
    this.identity = {
      userNumber: identity.userNumber, // Firebase UID
      userName: identity.userName,
      email: identity.email,
      avatar: identity.avatar
    };

    // Group 2: Settings
    this.settings = {
      musicLevel: settings.musicLevel ?? 50,
      sfxLevel: settings.sfxLevel ?? 50,
      dsFreePlayModal: settings.dsFreePlayModal ?? false
    };

    // Group 3: Progress
    this.progress = {
      level: progress.level ?? 1, //
      highScores: progress.highScores ?? [],
      signupDate: progress.signupDate || new Date().toISOString()
    };
  }
}
///////////////////////////////////////////////////////////
//How you would create a new Player

const newPlayer = new Player({
  identity: {
    userNumber: "FB-12345",
    userName: "PixelKnight",
    email: "knight@example.com",
    avatar: "knight_icon.png"
  },
  settings: {
    musicLevel: 50,
    sfxLevel: 50
  },
  progress: {
    level: 1
  }
});

// Accessing data is intuitive:
console.log(newPlayer.identity.userName); // "PixelKnight"
console.log(newPlayer.settings.musicLevel); // 80

//settings: can be stored as persistant local storage
//progress: is stored both locally and in the remote database 
// to allow for syncing across devices and backup. Local storage 
// can be used for quick access and offline play, while the remote 
// database ensures data is not lost and can be accessed from any device.
//////////////////////////////////////////////////////////////////////

//1. Updated Player Class
//By adding a static fromFirestore method, you can keep the logic for "how to build a player from a database" inside the class itself.


class Player {
 constructor({
    identity = {},
    settings = {},
    progress = {}
  } = {}) {
    // Group 1: Identity
    this.identity = {
      userNumber: identity.userNumber, // Firebase UID
      userName: identity.userName,
      email: identity.email,
      avatar: identity.avatar
    };

    // Group 2: Settings
    this.settings = {
      musicLevel: settings.musicLevel ?? 100,
      sfxLevel: settings.sfxLevel ?? 100,
      dsFreePlayModal: settings.dsFreePlayModal ?? false
    };

    // Group 3: Progress
    this.progress = {
      level: progress.level ?? 1, //
      highScores: progress.highScores ?? [],
      signupDate: progress.signupDate || new Date().toISOString()
    };
  }

  // Static factory method to create a Player from a Firestore snapshot
  static fromFirestore(snapshot, options) {
    const data = snapshot.data(options);
    return new Player({
      ...data,
      userNumber: snapshot.id // Use the Doc ID as the userNumber
    });
  }

  // Method to prepare data for saving back to Firestore
  toFirestore() {
    return {
      userName: this.userName,
      signupDate: this.signupDate,
      avatar: this.avatar,
      email: this.email,
      highScores: this.highScores,
      level: this.level,
      musicLevel: this.musicLevel,
      sfxLevel: this.sfxLevel,
      dsFreePlayModal: this.dsFreePlayModal
    };
  }
}

///////////////////////////////////////////////////////////////////////////////////////////
//2. Using the Firestore Converter
//The Firestore Data Converter is a built-in tool that forces Firestore to always 
// return your class instances instead of plain JSON objects.

import { doc, getDoc, getFirestore } from "firebase/firestore";

const db = getFirestore();

// 1. Define the converter
const playerConverter = {
  toFirestore: (player) => player.toFirestore(),
  fromFirestore: (snapshot, options) => Player.fromFirestore(snapshot, options)
};

// 2. Use it when referencing a document
async function getPlayer(userId) {
  const playerRef = doc(db, "players", userId).withConverter(playerConverter);
  const docSnap = await getDoc(playerRef);

  if (docSnap.exists()) {
    const player = docSnap.data(); // This is now a real 'Player' instance!
    console.log(player.userName); 
    return player;
  }
}

///////////////////////////////////////////////////////////////////////////////////////////////
// Real-Time Leaderboard Code
// This snippet listens for the top 5 players. If a new player enters the top 5 or an existing leader's score changes, 
// the onSnapshot callback fires immediately.