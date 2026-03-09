



import { svgPathProperties } from "svg-path-properties";
import { Howl, Howler } from 'howler';
console.log(Howler);

////////////////////////////////////////////////////////////////////
// Simple particle system for collision effects ///////////////////
class CollisionParticle {
    constructor(x, y,color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 8;
        this.vy = (Math.random() - 0.5) * 8;
        this.life = 1;
        this.decay = 0.02;
        this.size = Math.random() * 4 + 2;
        this.color =color
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.2; // gravity
        this.life -= this.decay;
    }

    draw(ctx) {  
        ctx.save();
        ctx.globalAlpha = this.life;
        //ctx.fillStyle = '#FFD700'; // Gold color
        ctx.fillStyle= this.color
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

const collisionParticles = [];

function handleCollisionEffect(x, y, color) {
    // Create burst of particles

    console.log(`the color that was passed to the particle function was ${color}`);

    for (let i = 0; i < 20; i++) {
        collisionParticles.push(new CollisionParticle(x, y, color));
    }
    console.log(`collisionParticlesArray is ${collisionParticles[0]}`); 
}

function updateCollisionParticles() {
    for (let i = collisionParticles.length - 1; i >= 0; i--) {
        collisionParticles[i].update();
        collisionParticles[i].draw(ctx);
        
        if (collisionParticles[i].isDead()) {
            collisionParticles.splice(i, 1);
        }
    }
} 

/////////////////////////////////////////////////////////////////
//Canvas setup /////////////////////////////////////////////////


const canvas = document.getElementById('canvas1');
const ctx = canvas.getContext('2d');

canvas.width = 1920;
canvas.height = 1080;

const spriteCanvas = document.getElementById('spriteCanvas');
const spriteCtx = spriteCanvas.getContext('2d');

const gameOverPopUp = document.getElementById('gameOverImage');
const strike1Image = document.getElementById('strike1Image');
const strike2Image = document.getElementById('strike2Image'); 
const strike3Image = document.getElementById('strike3Image');
const playAgainButton = document.getElementById('playAgainButton');

const levelUpPopUp = document.getElementById('levelUpImage');
const levelUpText = document.getElementById('levelUpText');
const nextLevelButton = document.getElementById('nextLevelButton');

const strkBox1 = document.getElementById('strk1Box');
const strkBox2 = document.getElementById('strk2Box');
const strkBox3 = document.getElementById('strk3Box');

// Freeplay mode elements
const levelSelectText = document.getElementById('levelSelectText');
const levelButtons = document.querySelector('.levelButtons');
const level1Button = document.getElementById('level1Graphic');
const level2Button = document.getElementById('level2Graphic');
const level3Button = document.getElementById('level3Graphic');
const level4Button = document.getElementById('level4Graphic');
const levelButtonsArray = [level1Button, level2Button, level3Button, level4Button];
const freeplayModal = document.getElementById('freeplayModal');
const freeplayButton = document.getElementById('freeplayButton'); // "QUACK ON" button
// const dontShowCheckbox = document.getElementById('dontShowCheckbox'); // Disabled: not needed for freeplay mode

// Victory duck sprite animation system
const spriteAnimation = {
  spriteSheet: new Image(),
  isPlaying: false,
  holdLastFrame: false,
  currentFrame: 0,
  lastDrawFrame: -1,
  timeAccumulator: 0,
  lastTime: performance.now(),
  
  // Define 14 frames: each 256px wide, y=0, 340px tall
  // Adjust duration values to tweak timing (in milliseconds)
  frames: [
    { x: 0,    y: 0, w: 256, h: 340, duration: 80 },
    { x: 256,  y: 0, w: 256, h: 340, duration: 80 },
    { x: 512,  y: 0, w: 256, h: 340, duration: 80 },
    { x: 768,  y: 0, w: 256, h: 340, duration: 80 },
    { x: 1024, y: 0, w: 256, h: 340, duration: 80 },
    { x: 1280, y: 0, w: 256, h: 340, duration: 80 },
    { x: 1536, y: 0, w: 256, h: 340, duration: 80 },
    { x: 1792, y: 0, w: 256, h: 340, duration: 80 },
    { x: 2048, y: 0, w: 256, h: 340, duration: 80 },
    { x: 2304, y: 0, w: 256, h: 340, duration: 80 },
    { x: 2560, y: 0, w: 256, h: 340, duration: 80 },
    { x: 2816, y: 0, w: 256, h: 340, duration: 80 },
    { x: 3072, y: 0, w: 256, h: 340, duration: 80 },
    { x: 3328, y: 0, w: 256, h: 340, duration: 200 }  // Last frame lingers
  ],
  
  start: function() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.holdLastFrame = false;
    this.currentFrame = 0;
    this.lastDrawFrame = -1;
    this.timeAccumulator = 0;
    this.lastTime = performance.now();
    spriteCanvas.style.visibility = 'visible';
    console.log('🎬 Sprite animation started', {
      isPlaying: this.isPlaying,
      spriteLoaded: this.spriteSheet.complete
    });
  },
  
  stop: function() {
    console.log('🛑 Sprite animation stopped', { wasPlaying: this.isPlaying });
    this.isPlaying = false;
    this.holdLastFrame = false;
    spriteCanvas.style.visibility = 'hidden';
  },
  
  update: function(currentTime) {
    if (!this.isPlaying) {
      return;
    }
    
    const delta = currentTime - this.lastTime;
    this.lastTime = currentTime;
    
    this.timeAccumulator += delta;
    const frameData = this.frames[this.currentFrame];

    if (this.timeAccumulator >= frameData.duration) {
      this.timeAccumulator -= frameData.duration;
      this.currentFrame++;
      
      if (this.currentFrame >= this.frames.length) {
        this.currentFrame = this.frames.length - 1;
        this.isPlaying = false;
        this.holdLastFrame = true;
      } else {
        const newFrameData = this.frames[this.currentFrame];
        console.log(`🎞️ Adv Frame: ${this.currentFrame}`);
      }
    }
  },
  
  draw: function(targetCtx, x, y, width, height) {
    if (!this.isPlaying && !this.holdLastFrame) {
      return;
    }
    if (!this.spriteSheet.complete) {
      return;
    }
    
    const frameData = this.frames[this.currentFrame];

    try {
      targetCtx.drawImage(
        this.spriteSheet,
        frameData.x, frameData.y, frameData.w, frameData.h,
        x, y, width, height
      );
      this.lastDrawFrame = this.currentFrame;
    } catch (err) {
      console.error('❌ drawImage error:', err.message);
    }
  }
};

console.log('✅ spriteAnimation object created with', spriteAnimation.frames.length, 'frames');

// Set handlers BEFORE src to catch immediate/cached loads
spriteAnimation.spriteSheet.onload = function() {
  console.log('✅ Victory sprite loaded successfully', {
    width: spriteAnimation.spriteSheet.width,
    height: spriteAnimation.spriteSheet.height,
    complete: spriteAnimation.spriteSheet.complete,
    src: this.src,
    naturalWidth: this.naturalWidth,
    naturalHeight: this.naturalHeight
  });
};

spriteAnimation.spriteSheet.onerror = function(err) {
  console.error('❌ Failed to load victory sprite', {
    path: 'assets/sprites/victory sprite single strip1a.png',
    error: err,
    src: this.src
  });
};

// Set src AFTER handlers
spriteAnimation.spriteSheet.src = 'assets/sprites/victory sprite single strip1a.png';
console.log('📥 Loading sprite sheet...', { src: 'assets/sprites/victory sprite single strip1a.png' });

// Check if already loaded (from cache)
setTimeout(() => {
  console.log('⏱️ Sprite status check (10ms):', {
    complete: spriteAnimation.spriteSheet.complete,
    width: spriteAnimation.spriteSheet.width,
    height: spriteAnimation.spriteSheet.height,
    naturalWidth: spriteAnimation.spriteSheet.naturalWidth,
    naturalHeight: spriteAnimation.spriteSheet.naturalHeight,
    src: spriteAnimation.spriteSheet.src
  });
}, 10);

// Initialize GSAP state for popup and button
if (window.gsap) {
  gsap.set(gameOverPopUp, { scale: 0, opacity: 0, transformOrigin: '50% 50%', pointerEvents: 'none' });
  gsap.set(playAgainButton, { scale: 0, opacity: 0, transformOrigin: '50% 50%', pointerEvents: 'none' });
  gsap.set(strike1Image, { scale: 0, opacity: 0, transformOrigin: '50% 50%', pointerEvents: 'none' });
  gsap.set(strike2Image, { scale: 0, opacity: 0, transformOrigin: '50% 50%', pointerEvents: 'none' });
  gsap.set(strike3Image, { scale: 0, opacity: 0, transformOrigin: '50% 50%', pointerEvents: 'none' });
  gsap.set(levelUpPopUp, { scale: 0, opacity: 0, transformOrigin: '50% 50%', pointerEvents: 'none' });
  gsap.set(levelUpText, { opacity: 0 });
  gsap.set(nextLevelButton, { scale: 0, opacity: 0, transformOrigin: '50% 50%', pointerEvents: 'none' });
  
  // Initialize freeplay modal
  if (freeplayModal) {
    gsap.set(freeplayModal, { scale: 0, opacity: 0, transformOrigin: '50% 50%', pointerEvents: 'none' });
  }
}

//////////////////////////////////////////////////////////////////////////
// PROHIBITED ICON - Shows when clicking disabled buttons ///////////////
//////////////////////////////////////////////////////////////////////////

function showProhibitedIcon(button) {
  // Create prohibited icon (circle with slash) - SVG-based
  const prohibitedIcon = document.createElement('div');
  prohibitedIcon.innerHTML = `
    <svg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
      <circle cx="30" cy="30" r="28" fill="rgba(255, 50, 50, 0.8)" stroke="white" stroke-width="2"/>
      <line x1="12" y1="48" x2="48" y2="12" stroke="white" stroke-width="4" stroke-linecap="round"/>
    </svg>
  `;
  
  prohibitedIcon.style.cssText = `
    position: fixed;
    pointer-events: none;
    z-index: 10000;
    filter: drop-shadow(0 0 8px rgba(0, 0, 0, 0.5));
  `;
  
  // Position icon at button center
  const rect = button.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  
  prohibitedIcon.style.left = (centerX - 30) + 'px';
  prohibitedIcon.style.top = (centerY - 30) + 'px';
  
  document.body.appendChild(prohibitedIcon);
  
  // Animate in and out
  gsap.fromTo(prohibitedIcon, 
    { scale: 0.5, opacity: 0 },
    { 
      scale: 1, 
      opacity: 1, 
      duration: 0.15,
      ease: 'back.out(2)',
      onComplete: () => {
        // Hold for a moment then fade out
        gsap.to(prohibitedIcon, {
          delay: 0.3,
          opacity: 0,
          scale: 0.7,
          duration: 0.2,
          ease: 'power2.in',
          onComplete: () => {
            prohibitedIcon.remove();
          }
        });
      }
    }
  );
}

/*---------------------------------------------sounds-------------------------------------------------*/

/*-------------music-----------------------------------------------------------------------------------*/
const musicLoop1 = new Howl({ 
  src:['sounds/music/ambiduckstrous loop1.mp3'], 
  volume: 0.5, 
  loop: true,   
});  
const musicLoop2 = new Howl({
  src:['sounds/music/ambiduckstrous loop2.mp3'],
  volume: 0.5,
  loop: true  
});  

const freeplayTheme = new Howl({
  src:['sounds/music/ambiduckstrous main theme 1.mp3'],
  volume: 0.5,
  loop: false
});

musicLoop1.play();



/*-----------SFX-------------------------------------------------------------------------*/
const gateHitSound = new Howl({ 
  src:['sounds/SFX/sfx_duck_trap1.mp3'], 
  volume: 0.5,    
});    

const gameOverSound = new Howl({
  src:['sounds/SFX/kitchen-timer.wav'], 
  volume: 0.5,    
});

const playAgain = new Howl({
  src:['sounds/SFX/sfx_duck_quack1.mp3'], 
  volume: 0.5,    
});

const pop1 = new Howl({
  src:['sounds/SFX/sfx_duck_mouthpop_1.mp3'], 
  volume: 0.5,    
});

const pop2 = new Howl({ 
  src:['sounds/SFX/sfx_duck_mouthpop_2.mp3'], 
  volume: 0.5,    
});   

const pop3 = new Howl({
  src:['sounds/SFX/sfx_duck_mouthpop_3.mp3'], 
  volume: 0.5,    
});

const pop4 = new Howl({   
  src:['sounds/SFX/sfx_duck_mouthpop_4.mp3'],
  volume: 0.5,
});
const pop5 = new Howl({
  src:['sounds/SFX/sfx_duck_mouthpop_5.mp3'],
  volume: 0.5,
});

const fanfare1 = new Howl({
  src:['sounds/SFX/fanfare1.mp3'],
  volume: 0.5,
});

const fanfare2 = new Howl({
  src:['sounds/SFX/fanfare2.mp3'],
  volume: 0.5,
});

const fanfare3 = new Howl({
  src:['sounds/SFX/fanfare3.mp3'],
  volume: 0.5,
});

const fanfare4 = new Howl({
  src:['sounds/SFX/fanfare4.mp3'],
  volume: 0.5,
});

/*---------------------------------------------sound groups for slider control-------------------------------------------*/
const musicGroup = [musicLoop1, musicLoop2, freeplayTheme];
const sfxGroup = [gateHitSound, gameOverSound, playAgain, pop1, pop2, pop3, pop4, pop5, fanfare1, fanfare2, fanfare3, fanfare4];

/*---------------------------------------------pop sound cycling function-------------------------------------------*/
const popSounds = [pop1, pop2, pop3, pop4, pop5];
let currentIndex = 0;

function playCycledPopSound() {
    // 1. Create the audio object
    const currentPopSound = popSounds[currentIndex];
    
    // 2. Play the sound
    currentPopSound.play();
    
    // 3. Increment the index and cycle back to 0 if it reaches 5
    currentIndex = (currentIndex + 1) % popSounds.length;
}




//pause button//////////////////////////////////////////////////
let isRunning = true;
const pauseButton = document.getElementById('pauseButton');
const globalMuteButton = document.getElementById('globalMute');
let isMuted = false;

// Track which sounds were playing before pause
let soundsPlayingBeforePause = [];

function togglePause() {
  // Don't allow pausing while a modal is showing
  if (isShowingLevelPopup) {
    console.log('⚠️ Pause button disabled while level modal is showing');
    return;
  }
  
  // Don't allow pausing while game over modal is showing
  if (gameOverPopUp && gameOverPopUp.style.opacity !== '0' && gameOverPopUp.style.opacity !== '') {
    console.log('⚠️ Pause button disabled while game over modal is showing');
    return;
  }
  
  isRunning = !isRunning; // Toggle the state
  
  // Update button appearance
  if (isRunning) {
    pauseButton.classList.remove('paused');
    pauseButton.classList.add('running');
    pauseButton.textContent = 'PAUSE';
    
    // Resume only sounds that were playing before pause
    soundsPlayingBeforePause.forEach(sound => sound.play());
    soundsPlayingBeforePause = []; // Clear the tracking array
    
    console.log(`▶️  RESUMING GAME`, {
      isRunning,
      spawnSpeed,
      duckVelocity,
      duckArrayLength: duckArray.length,
      spawnIntervalId
    });
    // Restart spawn interval when resuming
    clearInterval(spawnIntervalId);
    console.log(`▶️  RESUMED - SETINTERVAL using ${spawnSpeed}ms`, {spawnSpeed, type: typeof spawnSpeed});
    spawnIntervalId = setInterval(spawnOneDuck, spawnSpeed);
    console.log(`✅ Resume complete - new spawnIntervalId: ${spawnIntervalId}`);
    // Animation loop is already running, don't call requestAnimationFrame again
  } else {
    pauseButton.classList.remove('running');
    pauseButton.classList.add('paused');
    pauseButton.textContent = 'RESUME';
    
    // Track and pause all currently playing sounds
    soundsPlayingBeforePause = [];
    musicGroup.forEach(sound => {
      if (sound.playing()) {
        soundsPlayingBeforePause.push(sound);
        sound.pause();
      }
    });
    sfxGroup.forEach(sound => {
      if (sound.playing()) {
        soundsPlayingBeforePause.push(sound);
        sound.pause();
      }
    });
    
    console.log(`⏸️  PAUSING GAME`, {
      isRunning,
      spawnSpeed,
      duckVelocity,
      duckArrayLength: duckArray.length,
      spawnIntervalId,
      soundsPaused: soundsPlayingBeforePause.length
    });
    // Clear spawn interval when pausing to prevent invisible duck spawning
    clearInterval(spawnIntervalId);
    console.log(`⏸️  PAUSED - interval cleared, spawnIntervalId now: ${spawnIntervalId}`);
  }
}

function toggleGlobalMute() {
  isMuted = !isMuted;
  Howler.mute(isMuted);

  if (isMuted) {
    globalMuteButton.classList.remove('unmuted');
    globalMuteButton.classList.add('muted');
    globalMuteButton.textContent = 'UNMUTE ALL';
  } else {
    globalMuteButton.classList.remove('muted');
    globalMuteButton.classList.add('unmuted');
    globalMuteButton.textContent = 'MUTE ALL';
  }
}




function replay() {  
  
  console.log('Replay button clicked');
  
  // Reload high score from localStorage for current level before checking
  const storedHighScores = JSON.parse(localStorage.getItem('highScores')) || [0, 0, 0, 0];
  highScoreArray = storedHighScores;
  hiScore = highScoreArray[currentLevel - 1];
  console.log(`📥 Loaded high score from localStorage: ${hiScore} for level ${currentLevel}`);
  
              // Update hiScore if current score is higher
  if (window.gsap) {
    gsap.to(gameOverPopUp, { duration: 0.2, scale: 0, opacity: 0, ease: 'power2.in', onComplete: () => {
      gameOverPopUp.style.pointerEvents = 'none';
    }});
    gsap.to(playAgainButton, { duration: 0.2, scale: 0, opacity: 0, ease: 'power2.in', onComplete: () => {
      playAgainButton.style.pointerEvents = 'none';
    }});
  } else {
    playAgainButton.style.opacity = '0';
    gameOverPopUp.style.opacity = '0';
    playAgainButton.style.pointerEvents = 'none';
    gameOverPopUp.style.pointerEvents = 'none';
  }
  
  
  strkBox1.style.display = 'block';                         //reset/ show strike boxes
   strkBox2.style.display = 'block'; 
   strkBox3.style.display = 'block'; 

  if (window.gsap) {
    gsap.to(strike1Image, { duration: 0.2, opacity: 0, ease: 'power2.in', onComplete: () => {
      strike1Image.style.pointerEvents = 'none';
    }});
    gsap.to(strike2Image, { duration: 0.2, opacity: 0, ease: 'power2.in', onComplete: () => {
      strike2Image.style.pointerEvents = 'none';
    }});
    gsap.to(strike3Image, { duration: 0.2, opacity: 0, ease: 'power2.in', onComplete: () => {
      strike3Image.style.pointerEvents = 'none';
    }});
  } else {
    strike1Image.style.opacity = '0';
    strike2Image.style.opacity = '0';
    strike3Image.style.opacity = '0';
    strike1Image.style.pointerEvents = 'none';
    strike2Image.style.pointerEvents = 'none';
    strike3Image.style.pointerEvents = 'none';
  }
                                            
  isRunning = true;
  
  // Re-enable pause button when game over modal closes
  pauseButton.disabled = false;
  pauseButton.style.opacity = '1';
  pauseButton.style.cursor = 'pointer';
  pauseButton.classList.remove('paused');
  pauseButton.classList.add('running');
  pauseButton.textContent = 'PAUSE';
  console.log('🔓 Pause button re-enabled after game over modal');
  
  // Re-enable game manual button when game over modal closes
  gameManualButton.disabled = false;
  gameManualButton.style.opacity = '1';
  gameManualButton.style.cursor = 'pointer';
  console.log('🔓 Game manual button re-enabled after game over modal');
  
  // Re-enable restart button when game over modal closes
  const restartGameButton6 = document.getElementById('restartGame-button');
  if (restartGameButton6) {
    restartGameButton6.disabled = false;
    restartGameButton6.style.opacity = '1';
    restartGameButton6.style.cursor = 'pointer';
    console.log('🔓 Restart button re-enabled after game over modal');
  }
  
  // Animation loop is already running (animate() reschedules itself), don't call requestAnimationFrame again
  duckArray.length = 0;  
  collisionParticles.length = 0;
  
  // Clear keyboard tracking state to prevent gate color desync in freeplay
  keysPressed.clear();
  groupKeysPressed['1'].clear();
  groupKeysPressed['2'].clear();
  groupKeysPressed['3'].clear();
  groupKeysPressed['4'].clear();
  tripleSelected['1'] = false;
  tripleSelected['2'] = false;
  tripleSelected['3'] = false;
  tripleSelected['4'] = false;
  console.log('🎮 Cleared keyboard state tracking for fresh game');
                             
  clearInterval(spawnIntervalId);
  console.log(`🔄 REPLAY FUNCTION: Setting spawnSpeed to ${spawnSpeed}ms (currentLevel: ${currentLevel})`);
  spawnOneDuck();
  console.log(`⏰ SETINTERVAL in replay: using ${spawnSpeed}ms`, {spawnSpeed, type: typeof spawnSpeed});
  spawnIntervalId = setInterval(spawnOneDuck, spawnSpeed);
  console.log(`✅ Spawn interval restarted with spawnSpeed: ${spawnSpeed}ms`);
  strikes = 0;                                               // Reset strikes
  inning = strikes + 1;                                      // Reset inning                                             
  hiScore = score > hiScore ? score : hiScore;               //check hiscore before zeroing score
  
  // Save high score for current level
  if (hiScore > highScoreArray[currentLevel - 1]) {
    highScoreArray[currentLevel - 1] = hiScore;
  }
  
  score = 0;                                                // Reset score
  gameScore.textContent = String(score).padStart(4, '0');   // Update scoreboard
   const gameHiScore = document.getElementById('gameHiScore');
  gameHiScore.textContent = String(hiScore).padStart(4, '0');   // Update scoreboard

    inning1Score = 0; // Reset inning scores
    inning2Score = 0;
    inning3Score = 0;
    
    inningStartScores = [0, 0, 0]; // Track score at START of each inning for accurate calculation

    inn1Score.textContent = String(0).padStart(4, '0'); //reset inning score displays
    inn2Score.textContent = String(0).padStart(4, '0');
    inn3Score.textContent = String(0).padStart(4, '0');

  playAgain.play(); 
  
  // Restart music - respect slider volume setting
  const musicSlider = document.getElementById('volumeMusic');
  const musicVolume = musicSlider ? parseInt(musicSlider.value) / 100 : 0.5;
  
  musicLoop1.stop();
  musicLoop2.stop();
  freeplayTheme.stop();
  
  // Only play if slider is not muted
  if (musicVolume > 0) {
    if (isInFreeplayMode) {
      // In freeplay mode, use musicLoop2 for gameplay
      musicLoop2.volume(musicVolume).play();
      console.log(`▶️ Freeplay replay: musicLoop2 restarted at volume ${musicVolume}`);
    } else {
      musicLoop1.volume(musicVolume).play();
      console.log(`▶️ Normal replay: musicLoop1 restarted at volume ${musicVolume}`);
    }
  }
  
  // musicLoop1.stop();                                 //stop music
  // musicLoop1.play();                                        //play sound
  
  // Reset freeplay mode and hide level select buttons (but keep them visible if IN freeplay mode)
  if (!isInFreeplayMode) {
    isInFreeplayMode = false;
    nextLevelButton.textContent = 'NEXT LEVEL';
    levelSelectText.style.visibility = 'hidden';
    levelButtons.style.visibility = 'hidden';
    levelButtonsArray.forEach(btn => btn.classList.remove('selected'));
  } else {
    console.log('🎮 Replaying in freeplay mode - keeping level buttons visible');
  }
  stopConfetti();
  
  console.log(`xxxxxxxxxxx Hi Score is now: ${hiScore}`);
  console.log(`xxxxxxxxxxxGame restarted. Score: ${score}, Strikes: ${strikes}, Inning: ${inning}`);
}

// Restart current game (reset score/strikes without changing level)
function restartGame() {
  // Don't allow restarting while a modal is showing
  if (isShowingLevelPopup) {
    console.log('⚠️ Restart disabled while level modal is showing');
    return;
  }
  
  // Don't allow restarting while game over modal is showing
  if (gameOverPopUp && gameOverPopUp.style.opacity !== '0' && gameOverPopUp.style.opacity !== '') {
    console.log('⚠️ Restart disabled while game over modal is showing');
    return;
  }
  
  console.log(`🔄 Restarting Level ${currentLevel}`);
  
  // Reset score and strikes for fresh start
  score = 0;
  strikes = 0;
  inning = 1;
  inning1Score = 0;
  inning2Score = 0;
  inning3Score = 0;
  inningStartScores = [0, 0, 0];
  
  // Update scoreboard displays
  gameScore.textContent = String(score).padStart(4, '0');
  inn1Score.textContent = String(0).padStart(4, '0');
  inn2Score.textContent = String(0).padStart(4, '0');
  inn3Score.textContent = String(0).padStart(4, '0');
  console.log('🎯 Score and strikes reset to 0');
  
  // Hide all strike images
  gsap.to(strike1Image, { duration: 0.2, scale: 0, opacity: 0, ease: 'power2.in', onComplete: () => {
    strike1Image.style.pointerEvents = 'none';
  }});
  gsap.to(strike2Image, { duration: 0.2, scale: 0, opacity: 0, ease: 'power2.in', onComplete: () => {
    strike2Image.style.pointerEvents = 'none';
  }});
  gsap.to(strike3Image, { duration: 0.2, scale: 0, opacity: 0, ease: 'power2.in', onComplete: () => {
    strike3Image.style.pointerEvents = 'none';
  }});
  console.log('🧹 Strike images hidden');
  
  // Clear all ducks and particles
  duckArray.length = 0;
  collisionParticles.length = 0;
  console.log('🦆 Cleared all ducks and particles');
  
  // Clear keyboard tracking state
  keysPressed.clear();
  groupKeysPressed['1'].clear();
  groupKeysPressed['2'].clear();
  groupKeysPressed['3'].clear();
  groupKeysPressed['4'].clear();
  tripleSelected['1'] = false;
  tripleSelected['2'] = false;
  tripleSelected['3'] = false;
  tripleSelected['4'] = false;
  console.log('🎮 Cleared keyboard state tracking');
  
  // Set game as running
  isRunning = true;
  
  // Update pause button to running state
  pauseButton.disabled = false;
  pauseButton.style.opacity = '1';
  pauseButton.style.cursor = 'pointer';
  pauseButton.classList.remove('paused');
  pauseButton.classList.add('running');
  pauseButton.textContent = 'PAUSE';
  console.log('⏯️ Pause button synced to running state');
  
  // Clear and restart spawn interval
  clearInterval(spawnIntervalId);
  console.log(`🔄 Restart: Restarting spawn with spawnSpeed: ${spawnSpeed}ms`);
  spawnOneDuck();
  spawnIntervalId = setInterval(spawnOneDuck, spawnSpeed);
  console.log(`✅ Spawn interval restarted with spawnSpeed: ${spawnSpeed}ms`);
  
  // Restart music - respect slider volume setting
  const musicSlider = document.getElementById('volumeMusic');
  const musicVolume = musicSlider ? parseInt(musicSlider.value) / 100 : 0.5;
  
  if (musicVolume > 0) {
    if (isInFreeplayMode) {
      musicLoop2.stop();
      musicLoop2.volume(musicVolume);
      musicLoop2.play();
      console.log(`▶️ Freeplay: musicLoop2 restarted at volume: ${musicVolume}`);
    } else {
      musicLoop1.stop();
      musicLoop1.volume(musicVolume);
      musicLoop1.play();
      console.log(`▶️ Normal: musicLoop1 restarted at volume: ${musicVolume}`);
    }
  }
  
  console.log(`✅ Game restarted. Level: ${currentLevel}, Score: ${score}, Strikes: ${strikes}`);
}

//GAME MANUAL FREEZE/UNFREEZE ///////////////////////////////////////////

// Helper function to serialize duck array
function serializeDuckArray() {
  return duckArray.map(duck => ({
    assignedPath: duck.assignedPath,
    x: duck.x,
    y: duck.y,
    color: duck.color,
    width: duck.width,
    height: duck.height,
    velocity: duck.velocity,
    distanceAlongPath: duck.distanceAlongPath,
    rotation: duck.rotation,
    hasCollided: duck.hasCollided
  }));
}

// Helper function to deserialize and reconstruct duck array
function deserializeDuckArray(serializedDucks) {
  duckArray = serializedDucks.map(duckData => {
    const duck = new Duck(
      duckData.assignedPath,
      duckData.x,
      duckData.y,
      duckData.color,
      duckData.width,
      duckData.height,
      duckData.velocity
    );
    // Restore exact state
    duck.distanceAlongPath = duckData.distanceAlongPath;
    duck.rotation = duckData.rotation;
    duck.hasCollided = duckData.hasCollided;
    return duck;
  });
}

// Helper function to update score display on UI
function updateScoreDisplay() {
  const gameScore = document.getElementById('gameScore');
  const gameHiScore = document.getElementById('gameHiScore');
  const inn1Score = document.getElementById('inn1Score');
  const inn2Score = document.getElementById('inn2Score');
  const inn3Score = document.getElementById('inn3Score');
  
  if (gameScore) {
    gameScore.textContent = String(score).padStart(4, '0');
  }
  if (gameHiScore) {
    gameHiScore.textContent = String(hiScore).padStart(4, '0');
  }
  
  // Update inning scores if they exist
  if (inn1Score) {
    inn1Score.textContent = String(inning).padStart(4, '0');
  }
  if (inn2Score) {
    inn2Score.textContent = String(inning2Score).padStart(4, '0');
  }
  if (inn3Score) {
    inn3Score.textContent = String(inning3Score).padStart(4, '0');
  }
}

// Helper function to update level graphic based on current level
function updateLevelGraphic() {
  const graphicMap = {
    1: level1Graphic,
    2: level2Graphic,
    3: level3Graphic,
    4: level4Graphic
  };
  
  if (graphicMap[currentLevel]) {
    currentLevelGraphic = graphicMap[currentLevel];
    console.log(`📊 Level graphic updated to level ${currentLevel}`);
  }
}

// Helper function to update pause button appearance
function updatePauseButtonAppearance() {
  if (isRunning) {
    pauseButton.classList.remove('paused');
    pauseButton.classList.add('running');
    pauseButton.textContent = 'PAUSE';
    console.log('⏯️ Pause button updated to PAUSE (running state)');
  } else {
    pauseButton.classList.remove('running');
    pauseButton.classList.add('paused');
    pauseButton.textContent = 'RESUME';
    console.log('⏯️ Pause button updated to RESUME (paused state)');
  }
}

// Helper function to update mute button appearance
function updateMuteButtonAppearance() {
  if (isMuted) {
    globalMuteButton.classList.remove('unmuted');
    globalMuteButton.classList.add('muted');
    console.log('🔇 Mute button updated to MUTED state');
  } else {
    globalMuteButton.classList.remove('muted');
    globalMuteButton.classList.add('unmuted');
    console.log('🔊 Mute button updated to UNMUTED state');
  }
}

// Helper function to update strike display on UI
function updateStrikeDisplay() {
  if (strikes >= 1) {
    gsap.set(strike1Image, { scale: 1, opacity: 1, pointerEvents: 'auto' });
  } else {
    gsap.set(strike1Image, { scale: 0, opacity: 0, pointerEvents: 'none' });
  }
  if (strikes >= 2) {
    gsap.set(strike2Image, { scale: 1, opacity: 1, pointerEvents: 'auto' });
  } else {
    gsap.set(strike2Image, { scale: 0, opacity: 0, pointerEvents: 'none' });
  }
  if (strikes >= 3) {
    gsap.set(strike3Image, { scale: 1, opacity: 1, pointerEvents: 'auto' });
  } else {
    gsap.set(strike3Image, { scale: 0, opacity: 0, pointerEvents: 'none' });
  }
}

function freezeGameForManual() {
  // Don't allow opening manual while a modal is showing (force dismissing modals first)
  if (isShowingLevelPopup) {
    console.log('⚠️ Game manual disabled while level modal is showing - dismiss the modal first');
    return;
  }
  
  // Don't allow opening manual while game over modal is showing
  if (gameOverPopUp && gameOverPopUp.style.opacity !== '0' && gameOverPopUp.style.opacity !== '') {
    console.log('⚠️ Game manual disabled while game over modal is showing - dismiss the modal first');
    return;
  }
  
  // Save complete game state to sessionStorage
  const duckSerialized = serializeDuckArray();
  const frozenState = {
    gameFrozenForManual: true,
    isRunning: isRunning,
    spawnSpeed: spawnSpeed,
    currentLevel: currentLevel,
    score: score,
    strikes: strikes,
    inning: inning,
    inning2Score: inning2Score,
    inning3Score: inning3Score,
    hiScore: hiScore,
    isMuted: isMuted,
    duckArray: duckSerialized
  };
  
  console.log('❄️  FREEZING GAME FOR MANUAL VIEW');
  console.log('📦 State being saved:', {
    currentLevel,
    score,
    strikes,
    inning,
    isRunning,
    spawnSpeed,
    isMuted,
    duckCount: duckSerialized.length,
    hiScore
  });
  
  try {
    sessionStorage.setItem('frozenGameState', JSON.stringify(frozenState));
    console.log('✅ Frozen state saved to sessionStorage');
  } catch (error) {
    console.error('❌ Error saving frozen state:', error);
  }
  
  // Freeze the game
  isRunning = false;
  clearInterval(spawnIntervalId);
  console.log('⏸️ Game logic paused, spawn interval cleared');
  
  // Pause all music while viewing manual
  musicGroup.forEach(sound => sound.pause());
  sfxGroup.forEach(sound => sound.pause());
  console.log('⏸️ All music paused for manual view');
  
  // Pause GSAP animations
  gsap.globalTimeline.pause();
  console.log('⏸️ GSAP timeline paused');
  
  // Navigate to game manual
  console.log('→ Navigating to game-manual.html...');
  window.location.href = 'game-manual.html';
}

function resumeGameFromManual() {
  // Check if returning from manual
  const frozenStateJson = sessionStorage.getItem('frozenGameState');
  
  console.log('🔍 resumeGameFromManual() called - checking for frozen state...');
  console.log('frozenGameState in storage:', frozenStateJson ? 'FOUND' : 'NOT FOUND');
  
  if (frozenStateJson) {
    try {
      const frozenState = JSON.parse(frozenStateJson);
      
      console.log('📦 Frozen state data:', frozenState);
      
      // Restore all game state variables
      isRunning = frozenState.isRunning;
      spawnSpeed = frozenState.spawnSpeed;
      currentLevel = frozenState.currentLevel;
      score = frozenState.score;
      strikes = frozenState.strikes;
      inning = frozenState.inning;
      inning2Score = frozenState.inning2Score;
      inning3Score = frozenState.inning3Score;
      hiScore = frozenState.hiScore;
      isMuted = frozenState.isMuted || false;
      
      // Apply mute state to Howler
      Howler.mute(isMuted);
      
      console.log('✅ Variables restored:', {
        currentLevel,
        score,
        strikes,
        inning,
        isRunning,
        spawnSpeed
      });
      
      // Restore duck array with exact positions and state
      if (frozenState.duckArray && frozenState.duckArray.length > 0) {
        deserializeDuckArray(frozenState.duckArray);
        console.log(`✅ ${frozenState.duckArray.length} ducks restored at exact positions`);
      } else {
        console.log('ℹ️ No ducks in frozen state');
      }
      
      // Clear the frozen state from storage
      sessionStorage.removeItem('frozenGameState');
      console.log('🗑️ Frozen state cleared from sessionStorage');
      
      // Resume GSAP animations
      gsap.globalTimeline.resume();
      console.log('▶️ GSAP timeline resumed');
      
      // Restore pause state for music
      if (!isRunning) {
        // Game was paused - re-pause all music and restore the pause tracking
        musicGroup.forEach(sound => sound.pause());
        sfxGroup.forEach(sound => sound.pause());
        // Populate soundsPlayingBeforePause with the appropriate music so unpause will work
        // Assume the current music was what was playing before pause
        if (isInFreeplayMode) {
          soundsPlayingBeforePause = [freeplayTheme];
        } else {
          soundsPlayingBeforePause = [musicLoop1];
        }
        console.log('⏸️ Music paused to match saved pause state, preserved for resume');
      } else {
        // Game was running - ensure music is playing and track it
        musicGroup.forEach(sound => {
          if (!sound.playing()) sound.play();
        });
        // Populate soundsPlayingBeforePause with currently playing music so pause/resume works correctly
        soundsPlayingBeforePause = musicGroup.filter(sound => sound.playing());
        console.log('▶️ Music resumed to match running state, tracking replay list');
      }
      
      // Always clear any existing spawn interval to prevent duplicates
      // (spawnDucks was already called on page load, creating an interval)
      clearInterval(spawnIntervalId);
      console.log('🧹 Cleared spawn interval from initial page load');
      
      // Restart spawn interval if game was running
      if (isRunning) {
        spawnIntervalId = setInterval(spawnOneDuck, spawnSpeed);
        console.log(`✅ Spawn interval restarted for running game (${spawnSpeed}ms)`);
      } else {
        console.log('⏸️ Game paused - spawn interval will start when game resumes');
      }
      
      // Update UI to reflect restored state
      updateScoreDisplay();
      updateStrikeDisplay();
      updateLevelGraphic();
      updatePauseButtonAppearance();
      updateMuteButtonAppearance();
      
      console.log('🔥 GAME RESUMED FROM MANUAL VIEW', {
        currentLevel,
        score,
        strikes,
        inning,
        isRunning,
        spawnSpeed,
        duckCount: duckArray.length,
        spawnIntervalId
      });
    } catch (error) {
      console.error('❌ Error restoring game state:', error);
    }
  } else {
    console.log('ℹ️ No frozen state found - starting fresh game');
  }
}

// Initialize: Check if returning from manual BEFORE animation loop starts (but after variables exist)
// This will be called right before animate()
let deferredRestoration = false;

function restoreIfNeeded() {
  if (!deferredRestoration) {
    deferredRestoration = true;
    resumeGameFromManual();
  }
}

document.getElementById("pauseButton").addEventListener("click", togglePause);
document.getElementById("playAgainButton").addEventListener("click", replay);
document.getElementById("globalMute").addEventListener("click", toggleGlobalMute);
document.getElementById("nextLevelButton").addEventListener("click", proceedToNextLevel);

// Game manual button handler
const gameManualButton = document.getElementById('game-manual');
if (gameManualButton) {
  gameManualButton.addEventListener('click', freezeGameForManual);
  console.log('✅ Game manual button wired');
}

// Restart game button handler
const restartGameButton = document.getElementById('restartGame-button');
if (restartGameButton) {
  restartGameButton.addEventListener('click', restartGame);
  console.log('✅ Restart game button wired');
}

// Level select button handlers (freeplay mode)
if (levelButtonsArray && levelButtonsArray.length > 0) {
  levelButtonsArray.forEach((button, index) => {
    if (button) {
      const levelNum = index + 1;
      button.addEventListener('click', (e) => {
        e.stopPropagation();
        // Pass true to indicate this click came from the modal
        selectLevelInFreeplay(levelNum, true);
      });
    }
  });
}

// Freeplay modal "QUACK ON" button handler - just closes the modal
if (freeplayButton) {
  freeplayButton.addEventListener('click', hideFreeplayModal);
}

// Prevent keyboard from triggering nextLevelButton
nextLevelButton.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    e.stopPropagation();
  }
});

// Initialize pause button styling on page load
pauseButton.classList.add('running');
globalMuteButton.classList.add('unmuted');

// Attach prohibited icon to buttons that get disabled
function attachProhibitedIconToAllButtons() {
  const pauseBtn = document.getElementById('pauseButton');
  const manualBtn = document.getElementById('game-manual');
  const restartBtn = document.getElementById('restartGame-button');
  
  [pauseBtn, manualBtn, restartBtn].forEach(button => {
    if (button) {
      // Use mousedown instead of click, as disabled buttons don't fire click events
      button.addEventListener('mousedown', (e) => {
        if (button.disabled) {
          e.preventDefault();
          e.stopPropagation();
          showProhibitedIcon(button);
        }
      }, true); // Use capture phase to ensure we catch it
      
      // Also catch pointer events for touch devices
      button.addEventListener('pointerdown', (e) => {
        if (button.disabled) {
          e.preventDefault();
          e.stopPropagation();
          showProhibitedIcon(button);
        }
      }, true);
    }
  });
  console.log('✅ Prohibited icon behavior attached to all buttons');
}

// Call the function to attach prohibited icon listeners
attachProhibitedIconToAllButtons();

// Initialize level select buttons (hidden until level 4 completion)
levelSelectText.style.visibility = 'hidden';
levelButtons.style.visibility = 'hidden';

/////////////////////////////////////////////////////////////////



















////////////////////////////////////////////////////////////////
//URLs for the duck GIFs
const duckImageUrls = {
  red: 'assets/red_duck_idle.png',
  lime:'assets/green_duck_idle.png',
  blue:  'assets/blue_duck_idle.png',
  black: 'assets/blk_duck_idle.png'
};
// const duckTypes = [{
//   id: 'red',
//   body: '#EF4444',
//   img: duckImageUrls.red
// }, {
//   id: 'lime',
//   body: '#22C55E',
//   img: duckImageUrls.lime
// }, {
//   id: 'blue',
//   body: '#3B82F6',
//   img: duckImageUrls.blue
// },
// {
//   id: 'black',
//   body: '#000000',
//   img: duckImageUrls.black
// }

// ];






//Get the SVG path data strings from the HTML element
const leftPath = document.getElementById('leftPath');
const svgPathData1 = leftPath.getAttribute("d");


const leftCenterPath = document.getElementById('leftCenterPath');
const svgPathData2 = leftCenterPath.getAttribute("d");

const rightPath = document.getElementById('rightPath');
const svgPathData3 = rightPath.getAttribute("d");

const rightCenterPath = document.getElementById('rightCenterPath');
const svgPathData4 = rightCenterPath.getAttribute("d");

// Level 3 paths
const leftToRightCross = document.getElementById('leftToRightCross');
const svgPathData5 = leftToRightCross.getAttribute("d");

const rightToLeftCross = document.getElementById('rightToLeftCross');
const svgPathData6 = rightToLeftCross.getAttribute("d");


var selectedSvg = svgPathData1;//set an initial value for first run

//create a new path objects using the data defined in index html
const pathL = new Path2D(svgPathData1);
const pathLCenter = new Path2D(svgPathData2);

const pathR = new Path2D(svgPathData3);
const pathRCenter = new Path2D(svgPathData4);

// Level 3 Path2D objects
const pathLToRCross = new Path2D(svgPathData5);
const pathRToLCross = new Path2D(svgPathData6);


//Define SVG paths with numeric labels for convenience in randomizing and referencing
const paths = {
  1: svgPathData1,
  2: svgPathData2,
  3: svgPathData3,
  4: svgPathData4,
  5: svgPathData5,
  6: svgPathData6,
};

// Declare currentLevel early so setRandomPath can access it
let currentLevel = 1;

/////////////////////////////////////////////////////////////////////
function setRandomPath() {
  // Determine available paths based on current level
  let availablePaths;
  
  if (currentLevel >= 3) {
    // Level 3+: Use all 6 paths (original 4 + new crossing paths for variety)
    availablePaths = [1, 2, 3, 4, 5, 6];
  } else {
    // Level 1-2: Use original 4 paths
    availablePaths = [1, 2, 3, 4];
  }

  // Generate a random index from available paths
  const randomIndex = Math.floor(Math.random() * availablePaths.length);
  const pathNumber = availablePaths[randomIndex];

  selectedSvg = paths[pathNumber];
  return selectedSvg;
}

////////////////////////////////////////////////////////////////////
// testing stuff

const length= leftPath.getTotalLength();
const pOnPath = leftPath.getPointAtLength(0);
console.log(length);

//console.log("indirect reference to path " + setRandomPath())
//console.log("getPointAtLength "+pOnPath.x, pOnPath.y);


const testPath = new svgPathProperties(setRandomPath());
//console.log("testing the getPointAtLength function "+ testPath.getPointAtLength)





// Duck class constructor///////////////////////////////////////////////
class Duck {
    constructor(assignedPath,x,y,color,width,height,velocity){
        this.image = new Image();
        this.image.src = duckImageUrls[color];
        this.assignedPath = assignedPath;
        this.x = x;
        this.y = y;
        this.color = color;
        this.width = width;
        this.height = height;
        this.velocity= velocity;//speed step size
        this.distanceAlongPath = 0;
        this.rotation = Math.PI; // Initialize at 180 degrees (Math.PI radians)
        this.hasCollided = false; // Prevent multiple collisions for same duck

        // this.angle = 0;
        // this.distance=.5;
    }
    // duck functions/////////////////////////////////
    draw() {
        // Draw the duck image at the current position with rotation
        if (this.image.complete) {
            ctx.save();
            ctx.translate(this.x, this.y); // Translate to duck position
            ctx.rotate(this.rotation); // Apply rotation
            ctx.drawImage(this.image, -5, 0, this.width, this.height); // Draw centered
            ctx.restore();
        }
        //console.log("drawn");
        //console.log(duckRect);
    }


    update(){

       this.draw();
  // Use a separate variable for distance along the path,
  // increment it by a small step each frame (or by 'this.velocity' if it's a speed)
  // Let's assume 'this.velocity' is the speed, so we track total distance.
  const previousDistance = this.distanceAlongPath;
  this.distanceAlongPath += this.velocity; // Assuming 'distanceAlongPath' is added to the constructor
  const distanceIncrease = this.distanceAlongPath - previousDistance;
  


  ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  // Sample log: log every 30 updates from first duck that exists
  // if (Math.random() < 0.03 && duckArray.length > 0) {
  //   console.log(`🦆 Duck update - distance increase: ${distanceIncrease} (velocity: ${this.velocity})`, {
  //     distanceAlongPath: this.distanceAlongPath,
  //     velocity: this.velocity,
  //     isRunning,
  //     duckArrayLength: duckArray.length
  //   });
  // }
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////// 
  // Get the point at the *current* distance
  const theSvgPath = new svgPathProperties(this.assignedPath);
  const point = theSvgPath.getPointAtLength(this.distanceAlongPath); // Loop path
 // const point = this.assignedPath.getPointAtLength(this.distanceAlongPath % this.assignedPath.getTotalLength()); // Loop path

  this.x = point.x;  //this is to match the "scale factor" for the motion paths which are drawn 4 times bigger than the impoted raw svgs
  this.y = point.y;
  
  // Get the tangent vector at current distance to align duck with path direction
  const tangent = theSvgPath.getTangentAtLength(this.distanceAlongPath);
  // Calculate angle from tangent and add 180 degrees (Math.PI)
  this.rotation = Math.atan2(tangent.y, tangent.x) + Math.PI*1.5;
   
  
  //temp so motion paths are visible
drawPath(pathL);
drawPath(pathLCenter); 
drawPath(pathR);
drawPath(pathRCenter);

// Draw Level 3 paths if at Level 3+
if (currentLevel >= 3) {
  drawPath(pathLToRCross);
  drawPath(pathRToLCross);
}

    }
  
    }// end of duck class definition
 ////////////////////////////////////////////////////////////////////////////////
 ////////////////////////////////////////////////////////////////////////////////


    // Gate class constructor///////////////////////////////////////////////
class Gate {
    constructor(x,y,color,width,height,selected){
        this.x = x;
        this.y = y;
        this.color = color;
        this.width = width;
        this.height = height;
        this.selected= selected;
       
    }

// gate functions
drawGate(){
        ctx.beginPath();
        ctx.rect(this.x,this.y,this.width,this.height)  
        ctx.fillStyle = this.color;
        ctx.fill();

    //highlights gate when it's key is pressed
    
     if(this.selected=== true){                                          
        ctx.strokeStyle = 'yellow'; // Border color
        ctx.lineWidth = 3;     // Border width
        ctx.strokeRect(this.x,this.y,this.width,this.height);
     }

        //console.log("is it selected " +this.color+ "   "+ this.selected)
}

}


const gateArray = []; //not used yet

const gateL = new Gate(465, 1000,'red',150,20,false);
const gateLC= new Gate(730, 1000,'lime',150,20,false);
const gateRC= new Gate(1038, 1000,'blue',150,20, false);
const gateR= new Gate(1350, 1000,'black',150,20, false);



       
    // array to hold spawned ducks before creating them
  let duckArray = [];

  // Game state tracking
  let score = 0;
  let strikes = 0;
 let maxStrikes = 3;
  let inning = 1;
let inning1Score = 0;
let inning2Score = 0;
let inning3Score = 0;
let inningStartScores = [0, 0, 0]; // Track score at START of each inning [inn1, inn2, inn3]
 
  let hiScore = 0;

  // Level system (currentLevel declared earlier with paths)
  let currentLevelGraphic = null;
  let currentBackground = null; // Will be set after images load
  
  // Animation properties for level graphic
  const levelGraphicAnim = {
    scale: 1,
    opacity: 1
  };

  // High scores tracking per level (index 0 = Level 1, etc.)
  let highScoreArray = [0, 0, 0, 0];
  
  // Load high scores from localStorage on init
  function loadHighScores() {
    const stored = localStorage.getItem('duckHuntHighScores');
    if (stored) {
      try {
        highScoreArray = JSON.parse(stored);
        console.log('📂 High scores loaded from localStorage:', highScoreArray);
      } catch (e) {
        console.error('Failed to parse stored high scores:', e);
      }
    }
  }
  
  // Save high scores to localStorage
  function saveHighScores() {
    localStorage.setItem('duckHuntHighScores', JSON.stringify(highScoreArray));
    console.log('💾 High scores saved to localStorage:', highScoreArray);
  }
  
  // Check and update high score for current level
  function checkHighScore(level, currentScore) {
    if (level < 1 || level > highScoreArray.length) return;
    
    if (currentScore > highScoreArray[level - 1]) {
      highScoreArray[level - 1] = currentScore;
      console.log(`🏆 new high score for Level ${level}= ${highScoreArray[level - 1]}`);
      saveHighScores();
      return true; // New high score
    }
    return false; // Not a new high score
  }
  
  // Initialize on page load
  loadHighScores();
  
  // Level unlock tracking (only unlocked when first achieved)
  let levelUnlocked = [true, false, false, false]; // Level 1 starts unlocked
  
  // Track if we're currently showing level popup
  let isShowingLevelPopup = false;
  
  // Freeplay mode variables
  let isInFreeplayMode = false;
  // let freeplayModalShown = false; // Disabled: not needed for freeplay mode
  let selectedLevelInFreeplay = null; // Track which level was selected in freeplay

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  // Level configuration object
  const levelConfig = {
    1: { threshold: 10, spawnSpeed: 3000, duckVelocity: 2 },
    2: { threshold: 10, spawnSpeed: 1500, duckVelocity: 2 },
    3: { threshold: 10, spawnSpeed: 2000, duckVelocity: 2 },
    4: { threshold: 10, spawnSpeed: 1000, duckVelocity: 2 }
  };







// Collision detection function
function checkCollisions(duck, index) {
  // Skip collision check if duck already collided
  if (duck.hasCollided) {
    return false;
  }

  const gateThreshold = 980; // Y position where collision should be detected
  const collisionMargin = 50; // Tolerance for collision detection

  // Check if duck is in the collision zone (y between gateThreshold and gateThreshold + margin)
  if (duck.y >= gateThreshold && duck.y <= gateThreshold + collisionMargin) {
    
    // Check if duck is at ANY gate zone
    let collidedGate = null;
    let gateName = null;

    if (duck.x >= gateL.x && duck.x <= gateL.x + gateL.width) {
      collidedGate = gateL;
      gateName = 'LEFT';
    } else if (duck.x >= gateLC.x && duck.x <= gateLC.x + gateLC.width) {
      collidedGate = gateLC;
      gateName = 'LEFT-CENTER';
    } else if (duck.x >= gateRC.x && duck.x <= gateRC.x + gateRC.width) {
      collidedGate = gateRC;
      gateName = 'RIGHT-CENTER';
    } else if (duck.x >= gateR.x && duck.x <= gateR.x + gateR.width) {
      collidedGate = gateR;
      gateName = 'RIGHT';
    }

    // If duck collided with a gate
    if (collidedGate) {
      console.log(`🎯 Collision detected: ${duck.color} duck at ${gateName} gate (${collidedGate.color}) at x=${Math.round(duck.x)}, y=${Math.round(duck.y)}`);
     

    
      // Mark duck as collided to prevent multiple collisions
      duck.hasCollided = true;
      
      // Check if duck color matches gate color
      if (duck.color === collidedGate.color) {
        // SUCCESS! Colors match - continue off screen, don't remove yet
        const pointsEarned = duck.color === 'black' ? 10 : 5;
        score += pointsEarned;
        
        // Update hiScore to match current score
        hiScore = score;
        
        console.log(`✅ SUCCESS! ${duck.color} duck passed through ${collidedGate.color} gate. Score +${pointsEarned}. Total: ${score}`);
        console.log(`Innings ${inning} - Score: ${score}`);

        playCycledPopSound();
        // DON'T remove - let duck continue until off screen

        //update scoreboard ///////////////////////////////////////////////////////////////////////////////////

        const gameScore = document.getElementById('gameScore');
        gameScore.textContent = String(score).padStart(4, '0');
        
        // Update hiScore display (shows progress in current level)
        const gameHiScore = document.getElementById('gameHiScore');
        gameHiScore.textContent = String(hiScore).padStart(4, '0');

        
      
        if (inning === 1) {
        inning1Score = score;
        inn1Score.textContent = String(score).padStart(4, '0');
        inningStartScores[1] = score; // Store score at START of inning 2
        
        }else if (inning === 2) {
        inning2Score = score - inningStartScores[1];
        inn2Score.textContent = String(inning2Score).padStart(4, '0');
        inningStartScores[2] = score; // Store score at START of inning 3
       
      }else{
        inning3Score = score - inningStartScores[2];
        inn3Score.textContent = String(inning3Score).padStart(4, '0');
      }



        return true; // Collision handled, but duck stays in array

        

      } else {
        // FAIL! Colors don't match - remove immediately
        handleCollision(duck.x, duck.y, duck.color);
        strikes++;
        // Check high score after each strike
        checkHighScore(currentLevel, score);
        console.log(`❌ WRONG COLOR! ${duck.color} duck hit ${collidedGate.color} gate!`);
        console.log(`Innings ${inning} - Score: ${score}`);
        console.log(`Strike ${strikes}/${maxStrikes}`);
        duckArray.splice(index, 1);
        gateHitSound.play();

        // Show strike duck head images and remove strike box place holders
          if(strikes ==1){
          strkBox1.style.display = 'none';
          if (window.gsap) {
            gsap.to(strike1Image, { duration: 0.3, scale: 1, opacity: 1, ease: 'back.out(1.7)', onStart: () => {
              strike1Image.style.pointerEvents = 'auto';
            }});
          } else {
            strike1Image.style.opacity = '1';
            strike1Image.style.pointerEvents = 'auto';
          }
          }

          if(strikes ==2){
          strkBox2.style.display = 'none';
          if (window.gsap) {
            gsap.to(strike2Image, { duration: 0.3, scale: 1, opacity: 1, ease: 'back.out(1.7)', onStart: () => {
              strike2Image.style.pointerEvents = 'auto';
            }});
          } else {
            strike2Image.style.opacity = '1';
            strike2Image.style.pointerEvents = 'auto';
          }
          }

          if(strikes ==3){
          strkBox3.style.display = 'none';
          if (window.gsap) {
            gsap.to(strike3Image, { duration: 0.3, scale: 1, opacity: 1, ease: 'back.out(1.7)', onStart: () => {
              strike3Image.style.pointerEvents = 'auto';
            }});
          } else {
            strike3Image.style.opacity = '1';
            strike3Image.style.pointerEvents = 'auto';
          }
          }

        
        // Check if game over
        if (strikes >= maxStrikes) {
          console.log('🏁 GAME OVER! Final Score: ' + score);
          // Final high score check
          checkHighScore(currentLevel, score);
          
          // Clear all remaining ducks so they don't render as strays during game over popup
          duckArray.length = 0;
          collisionParticles.length = 0;
          console.log('🧹 Cleared all ducks and particles on game over');
          
          // You can add game over logic here ///////////////////////////////////////////////////////
          ///////////////////////////////////////////////////////////////////////////////////////////

          if (window.gsap) {
            gsap.set(gameOverPopUp, { scale: 0, opacity: 0, pointerEvents: 'none' });
            gsap.set(playAgainButton, { scale: 0, opacity: 0, pointerEvents: 'none' });
            
            // Disable pause button during game over modal
            pauseButton.disabled = true;
            pauseButton.style.opacity = '0.5';
            pauseButton.style.cursor = 'not-allowed';
            console.log('🔒 Pause button disabled during game over modal');
            
            // Disable game manual button during game over modal
            gameManualButton.disabled = true;
            gameManualButton.style.opacity = '0.5';
            gameManualButton.style.cursor = 'not-allowed';
            console.log('🔒 Game manual button disabled during game over modal');
            
            // Disable restart button during game over modal
            const restartGameButton5 = document.getElementById('restartGame-button');
            if (restartGameButton5) {
              restartGameButton5.disabled = true;
              restartGameButton5.style.opacity = '0.5';
              restartGameButton5.style.cursor = 'not-allowed';
              console.log('🔒 Restart button disabled during game over modal');
            }
            
            gsap.to(gameOverPopUp, { duration: 0.5, scale: 1, opacity: 1, ease: 'back.out(1.7)', onStart: () => {
              gameOverPopUp.style.pointerEvents = 'auto';
            }});
            gsap.to(playAgainButton, { 
              duration: 0.4, 
              scale: 1, 
              opacity: 1, 
              ease: 'back.out(1.7)', 
              delay: 0.5,
              onStart: () => {
                playAgainButton.style.pointerEvents = 'auto';
              },
              onComplete: () => {
                // Add wobble after fade-in
                gsap.to(playAgainButton, { 
                  rotation: 5, 
                  duration: 0.1, 
                  yoyo: true, 
                  repeat: 3, 
                  ease: 'power1.inOut' 
                });
              }
            });
          } else {
            gameOverPopUp.style.opacity = '1';
            playAgainButton.style.opacity = '1';
            gameOverPopUp.style.pointerEvents = 'auto';
            playAgainButton.style.pointerEvents = 'auto';
          }

        
         gameOverSound.play(); //test sound
         
          // Only fade music if it's not muted (slider > 0)
          const musicSlider = document.getElementById('volumeMusic');
          if (musicSlider && parseInt(musicSlider.value) > 0) {
            // Fade from current slider value to 0
            const currentSliderVolume = parseInt(musicSlider.value) / 100;
            // Fade the appropriate music loop depending on game mode
            const musicLoopToFade = isInFreeplayMode ? musicLoop2 : musicLoop1;
            musicLoopToFade.fade(currentSliderVolume, 0, 3000);
          }
          
          clearInterval(spawnIntervalId);
          
          
          isRunning = false;                     // Stop the game loop
        } else {
          inning++;
        }
        return true; // Collision handled
      }
    }
  }
  return false; // No collision
}

// Global spawn speed variable (in milliseconds)
let spawnSpeed = 3000;
let spawnIntervalId = null;
let duckVelocity = 2;
console.log(`🎲 Initial spawnSpeed declaration: ${spawnSpeed}ms`);
console.log(`🦆 Initial duckVelocity declaration: ${duckVelocity}`);

// Helper function to spawn a single duck
function spawnOneDuck() {

  console.log('Spawning a new duck from spawnOneDuck function'); 
  const colors = ['red', 'lime', 'blue', 'black'];
  const randomIndex = Math.floor(Math.random() * colors.length);
  const randomColor = colors[randomIndex];

  const assignedPath = setRandomPath();
  const x = -100;
  const y = -100;  // draw first duck off screen
  const color = randomColor;
  const width = 25;
  const height = 65;
  const distanceAlongPath = 0;

  duckArray.push(new Duck(assignedPath, x, y, color, width, height, duckVelocity, distanceAlongPath));
}

// Main spawn function
function spawnDucks() {
  console.log(`📍 spawnDucks() called - Current spawnSpeed: ${spawnSpeed}ms`);
  // Spawn first duck immediately (no delay)
  spawnOneDuck();
  
  // Set up interval for subsequent ducks with spawnSpeed
  console.log(`⏰ SETINTERVAL in spawnDucks: using ${spawnSpeed}ms`, {spawnSpeed, type: typeof spawnSpeed});
  spawnIntervalId = setInterval(spawnOneDuck, spawnSpeed);
}

// Optional: Function to change spawn speed dynamically
function changeSpawnSpeed(newSpeed) {
  console.log(`⚙️  changeSpawnSpeed() called: ${spawnSpeed}ms → ${newSpeed}ms`);
  spawnSpeed = newSpeed;
  // Clear old interval and create new one so the change takes effect
  clearInterval(spawnIntervalId);
  console.log(`⏰ SETINTERVAL in changeSpawnSpeed: using ${spawnSpeed}ms`, {spawnSpeed, type: typeof spawnSpeed});
  spawnIntervalId = setInterval(spawnOneDuck, spawnSpeed);
  console.log(`✅ Spawn speed changed to ${spawnSpeed}ms (interval restarted)`);
}

// Function to change duck velocity per level
function changeDuckVelocity(newVelocity) {
  console.log(`🦆 changeDuckVelocity() called: ${duckVelocity} → ${newVelocity}`);
  duckVelocity = newVelocity;
  console.log(`✅ Duck velocity changed to ${duckVelocity}`);
}

// Show level unlock popup
function showLevelPopup(levelNumber) {
  console.log(`🎉 Showing Level ${levelNumber} popup (isInFreeplayMode: ${isInFreeplayMode})`);
  isShowingLevelPopup = true;
  isRunning = false; // Pause the game
  
  // Disable pause button while modal is showing (prevent accidental clicks)
  pauseButton.disabled = true;
  pauseButton.style.opacity = '0.5';
  pauseButton.style.cursor = 'not-allowed';
  console.log('🔒 Pause button disabled during level popup');
  
  // Disable game manual button while modal is showing (force dismissing modal first)
  gameManualButton.disabled = true;
  gameManualButton.style.opacity = '0.5';
  gameManualButton.style.cursor = 'not-allowed';
  console.log('🔒 Game manual button disabled during level popup');
  
  // Disable restart button while modal is showing
  const restartGameButton = document.getElementById('restartGame-button');
  if (restartGameButton) {
    restartGameButton.disabled = true;
    restartGameButton.style.opacity = '0.5';
    restartGameButton.style.cursor = 'not-allowed';
    console.log('🔒 Restart button disabled during level popup');
  }
  
  // Stop music to avoid clashing with fanfare (no fade, just stop)
  musicGroup.forEach(sound => sound.stop());
  console.log('⏸️ Music stopped for level up fanfare');
  
  // Clear spawn interval to prevent ducks from spawning during popup
  clearInterval(spawnIntervalId);
  
  // Delay sprite start to sync with popup appearing (popup takes 0.5s to scale in)
  setTimeout(() => {
    spriteAnimation.start();
  }, 300); // Start sprite 300ms into popup animation
  
  // Update the popup text to show the COMPLETED level (not the new level)
  const completedLevel = levelNumber;
  levelUpText.textContent = `LEVEL ${completedLevel} `;
  
  // Play the appropriate fanfare for the completed level
  const fanfares = [fanfare1, fanfare2, fanfare3, fanfare4];
  if (fanfares[completedLevel - 1]) {
    const fanfare = fanfares[completedLevel - 1];
    // Ensure sound is loaded before playing
    if (fanfare.state() === 'loaded') {
      fanfare.play();
    } else {
      fanfare.once('load', function() {
        fanfare.play();
      });
    }
    console.log(`Playing fanfare ${completedLevel} (for completing level ${completedLevel})`);
  }
  
  // LEVEL 4 COMPLETION: Start confetti only
  if (isInFreeplayMode) {
    // Start confetti animation
    startConfetti();
    
    // Change button text to "FREE PLAY MODE"
    nextLevelButton.textContent = 'FREE PLAY MODE';
    
    // NOTE: Level buttons are shown in showFreeplayModal() after modal appears
  }
  
  // Animate popup in with GSAP (same as gameOverPopUp)
  if (window.gsap) {
    gsap.set(levelUpPopUp, { scale: 0, opacity: 0, pointerEvents: 'none' });
    gsap.set(nextLevelButton, { scale: 0, opacity: 0, pointerEvents: 'none' });
    
    gsap.to(levelUpPopUp, { 
      duration: 0.5, 
      scale: 1, 
      opacity: 1, 
      ease: 'back.out(1.7)', 
      onStart: () => {
        levelUpPopUp.style.pointerEvents = 'auto';
      }
    });
    
    gsap.to(levelUpText, { 
      duration: 0.4, 
      opacity: 1, 
      ease: 'back.out(1.7)', 
      delay: 0.3
    });
    
    gsap.to(nextLevelButton, { 
      duration: 0.4, 
      scale: 1, 
      opacity: 1, 
      ease: 'back.out(1.7)', 
      delay: 0.5,
      onStart: () => {
        nextLevelButton.style.pointerEvents = 'auto';
      },
      onComplete: () => {
        // Blur the button to prevent keyboard focus and space bar triggering
        nextLevelButton.blur();
        // Add wobble after fade-in
        gsap.to(nextLevelButton, { 
          rotation: 5, 
          duration: 0.1, 
          yoyo: true, 
          repeat: 3, 
          ease: 'power1.inOut' 
        });
      }
    });
  } else {
    levelUpPopUp.style.opacity = '1';
    levelUpText.style.opacity = '1';
    nextLevelButton.style.opacity = '1';
    levelUpPopUp.style.pointerEvents = 'auto';
    nextLevelButton.style.pointerEvents = 'auto';
    nextLevelButton.blur();
  }
}

// Proceed to next level (called by NEXT LEVEL button) or show freeplay modal
function proceedToNextLevel() {
  console.log('Next Level button clicked (isInFreeplayMode: ' + isInFreeplayMode + ')');
  
  // Stop sprite animation
  spriteAnimation.stop();
  
  // If in freeplay mode, show the freeplay modal instead of proceeding to next level
  if (isInFreeplayMode) {
    console.log('🎮 Showing freeplay modal');
    
    // Hide level completion popup
    if (window.gsap) {
      gsap.to(levelUpPopUp, { duration: 0.3, scale: 0, opacity: 0, ease: 'power2.in', onComplete: () => {
        levelUpPopUp.style.pointerEvents = 'none';
      }});
      gsap.to(nextLevelButton, { duration: 0.3, scale: 0, opacity: 0, ease: 'power2.in', onComplete: () => {
        nextLevelButton.style.pointerEvents = 'none';
      }});
      gsap.to(levelUpText, { duration: 0.3, opacity: 0, ease: 'power2.in' });
    } else {
      nextLevelButton.style.opacity = '0';
      levelUpPopUp.style.opacity = '0';
      levelUpText.style.opacity = '0';
      nextLevelButton.style.pointerEvents = 'none';
      levelUpPopUp.style.pointerEvents = 'none';
    }
    
    // Show freeplay modal (with slight delay for popup fade out)
    setTimeout(() => {
      showFreeplayModal();
    }, 350);
    
    // Fade out confetti
    stopConfetti();
    
    return;
  }
  
  // Normal level progression (levels 1-3)
  // Hide popups
  if (window.gsap) {
    gsap.to(levelUpPopUp, { duration: 0.2, scale: 0, opacity: 0, ease: 'power2.in', onComplete: () => {
      levelUpPopUp.style.pointerEvents = 'none';
    }});
    gsap.to(nextLevelButton, { duration: 0.2, scale: 0, opacity: 0, ease: 'power2.in', onComplete: () => {
      nextLevelButton.style.pointerEvents = 'none';
    }});
    gsap.to(levelUpText, { duration: 0.2, opacity: 0, ease: 'power2.in' });
  } else {
    nextLevelButton.style.opacity = '0';
    levelUpPopUp.style.opacity = '0';
    levelUpText.style.opacity = '0';
    nextLevelButton.style.pointerEvents = 'none';
    levelUpPopUp.style.pointerEvents = 'none';
  }
  
  // Restart music before transitioning to next level
  const musicSlider = document.getElementById('volumeMusic');
  const musicVolume = musicSlider ? parseInt(musicSlider.value) / 100 : 0.5;
  if (musicVolume > 0) {
    if (isInFreeplayMode) {
      // In freeplay mode, use musicLoop2
      musicLoop2.stop();
      musicLoop2.volume(musicVolume);
      musicLoop2.play();
      console.log(`▶️ Freeplay: musicLoop2 restarted for next level at volume: ${musicVolume}`);
    } else {
      // In normal mode, use musicLoop1
      musicLoop1.stop();
      musicLoop1.volume(musicVolume);
      musicLoop1.play();
      console.log(`▶️ Normal: musicLoop1 restarted for next level at volume: ${musicVolume}`);
    }
  }
  
  // Transition to next level
  const nextLevel = currentLevel + 1;
  transitionToLevel(nextLevel);
  isShowingLevelPopup = false;
  isRunning = true;
  
  // Re-enable pause button when modal closes
  pauseButton.disabled = false;
  pauseButton.style.opacity = '1';
  pauseButton.style.cursor = 'pointer';
  pauseButton.classList.remove('paused');
  pauseButton.classList.add('running');
  pauseButton.textContent = 'PAUSE';
  console.log('🔓 Pause button re-enabled and synced to running state');
  
  // Re-enable game manual button when modal closes
  gameManualButton.disabled = false;
  gameManualButton.style.opacity = '1';
  gameManualButton.style.cursor = 'pointer';
  console.log('🔓 Game manual button re-enabled');
  
  // Re-enable restart button when modal closes
  const restartGameButton2 = document.getElementById('restartGame-button');
  if (restartGameButton2) {
    restartGameButton2.disabled = false;
    restartGameButton2.style.opacity = '1';
    restartGameButton2.style.cursor = 'pointer';
    console.log('🔓 Restart button re-enabled');
  }
  
  // Restart spawn interval
  clearInterval(spawnIntervalId);
  console.log(`🔄 proceedToNextLevel: Restarting spawn with spawnSpeed: ${spawnSpeed}ms`);
  // Spawn first duck immediately (like spawnDucks does)
  spawnOneDuck();
  console.log(`⏰ SETINTERVAL in proceedToNextLevel: using ${spawnSpeed}ms`, {spawnSpeed, type: typeof spawnSpeed});
  spawnIntervalId = setInterval(spawnOneDuck, spawnSpeed);
  
  // Animation loop is already running (animate() reschedules itself), don't call requestAnimationFrame again
}

/////////////////////////////////////////////////////////////////////////////////////
// CONFETTI ANIMATION SYSTEM
/////////////////////////////////////////////////////////////////////////////////////

const confettiParticles = [];

class ConfettiPiece {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 12;
    this.vy = Math.random() * -15 - 5; // Upward velocity
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = (Math.random() - 0.5) * 0.3;
    this.gravity = 0.3;
    this.life = 1;
    this.decay = 0.01;
    this.size = Math.random() * 6 + 3;
    this.color = ['#FF6B6B', '#FFE66D', '#4ECDC4', '#FF6348', '#45B7D1', '#FFA502'][Math.floor(Math.random() * 6)];
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.rotation += this.rotationSpeed;
    this.life -= this.decay;
  }

  draw(context) {
    context.save();
    context.globalAlpha = this.life;
    context.translate(this.x, this.y);
    context.rotate(this.rotation);
    context.fillStyle = this.color;
    context.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
    context.restore();
  }

  isDead() {
    return this.life <= 0 || this.y > canvas.height;
  }
}

function startConfetti() {
  console.log('🎉 Starting confetti animation');
  // Create burst of confetti from center of screen
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  console.log(`🎉 Confetti burst from (${centerX}, ${centerY})`);
  
  for (let i = 0; i < 60; i++) {
    confettiParticles.push(new ConfettiPiece(centerX, centerY));
  }
  console.log(`🎉 Created ${confettiParticles.length} confetti particles`);
}

function stopConfetti() {
  console.log('🛑 Stopping confetti animation');
  confettiParticles.length = 0;
}

function updateConfetti() {
  console.log(`🎨 updateConfetti() called - ${confettiParticles.length} particles, spriteCtx:`, spriteCtx ? 'EXISTS' : 'NULL');
  
  // Draw confetti on sprite canvas (on top layer)
  for (let i = confettiParticles.length - 1; i >= 0; i--) {
    confettiParticles[i].update();
    if (i === 0) {
      console.log(`🎨 Drawing confetti particle 0:`, confettiParticles[i]);
    }
    confettiParticles[i].draw(spriteCtx);
    
    if (confettiParticles[i].isDead()) {
      confettiParticles.splice(i, 1);
    }
  }
}

/////////////////////////////////////////////////////////////////////////////////////
// FREEPLAY MODE FUNCTIONS
/////////////////////////////////////////////////////////////////////////////////////

function showFreeplayModal() {
  console.log('📋 Showing freeplay modal');
  
  // Play freeplay theme music (respecting slider volume)
  if (typeof freeplayTheme !== 'undefined' && freeplayTheme) {
    // Stop and reset freeplay theme first, then play with current volume
    freeplayTheme.stop();
    
    const musicSlider = document.getElementById('volumeMusic');
    const musicVolume = musicSlider ? parseInt(musicSlider.value) / 100 : 0.5;
    
    if (musicVolume > 0) {
      freeplayTheme.volume(musicVolume).play();
      console.log('🎵 Playing freeplay theme music at volume:', musicVolume);
    } else {
      console.log('🔇 Freeplay theme muted (slider at 0)');
    }
  }
  
  // Check if freeplay modal HTML element exists
  if (!freeplayModal) {
    console.warn('⚠️ Freeplay modal HTML element not found - add #freeplayModal to your index.html');
    return;
  }
  
  // Check if user has seen this before (don't show again)
  // Disabled: always show freeplay modal
  // if (freeplayModalShown) {
  //   console.log('ℹ️ Freeplay modal already shown, skipping');
  //   return;
  // }
  
  isShowingLevelPopup = true;
  
  // Disable pause button while freeplay modal is showing
  pauseButton.disabled = true;
  pauseButton.style.opacity = '0.5';
  pauseButton.style.cursor = 'not-allowed';
  console.log('🔒 Pause button disabled during freeplay modal');
  
  // Disable game manual button while freeplay modal is showing
  gameManualButton.disabled = true;
  gameManualButton.style.opacity = '0.5';
  gameManualButton.style.cursor = 'not-allowed';
  console.log('🔒 Game manual button disabled during freeplay modal');
  
  // Disable restart button while freeplay modal is showing
  const restartGameButton3 = document.getElementById('restartGame-button');
  if (restartGameButton3) {
    restartGameButton3.disabled = true;
    restartGameButton3.style.opacity = '0.5';
    restartGameButton3.style.cursor = 'not-allowed';
    console.log('🔒 Restart button disabled during freeplay modal');
  }
  
  // Show level select buttons and text when modal is ready to be shown
  levelSelectText.style.visibility = 'visible';
  levelButtons.style.visibility = 'visible';
  
  // Show freeplay modal with animation
  if (window.gsap && freeplayModal) {
    gsap.set(freeplayModal, { scale: 0, opacity: 0, pointerEvents: 'none' });
    
    gsap.to(freeplayModal, {
      duration: 0.5,
      scale: 1,
      opacity: 1,
      ease: 'back.out(1.7)',
      onStart: () => {
        if (freeplayModal) freeplayModal.style.pointerEvents = 'auto';
      },
      onComplete: () => {
        if (freeplayButton) freeplayButton.blur();
        if (freeplayButton) {
          gsap.to(freeplayButton, {
            rotation: 5,
            duration: 0.1,
            yoyo: true,
            repeat: 3,
            ease: 'power1.inOut'
          });
        }
      }
    });
  } else if (freeplayModal) {
    freeplayModal.style.opacity = '1';
    freeplayModal.style.pointerEvents = 'auto';
    if (freeplayButton) freeplayButton.blur();
  }
}

function hideFreeplayModal() {
  console.log('❌ Hiding freeplay modal');
  
  if (!freeplayModal) return;
  
  if (window.gsap && freeplayModal) {
    gsap.to(freeplayModal, {
      duration: 0.3,
      scale: 0,
      opacity: 0,
      ease: 'power2.in',
      onComplete: () => {
        if (freeplayModal) freeplayModal.style.pointerEvents = 'none';
      }
    });
  } else if (freeplayModal) {
    freeplayModal.style.opacity = '0';
    freeplayModal.style.pointerEvents = 'none';
  }
}

function selectLevelInFreeplay(levelNumber, fromModal = false) {
  console.log(`✅ Level ${levelNumber} selected in freeplay mode`);
  
  selectedLevelInFreeplay = levelNumber;
  
  // Update button visual states (radio button behavior)
  levelButtonsArray.forEach((button, index) => {
    const btnLevel = index + 1;
    if (btnLevel === levelNumber) {
      button.classList.add('selected');
    } else {
      button.classList.remove('selected');
    }
  });
  
  // Load and display high score for selected level
  const levelHighScore = highScoreArray[levelNumber - 1];
  const gameHiScore = document.getElementById('gameHiScore');
  if (gameHiScore) {
    gameHiScore.textContent = String(levelHighScore).padStart(4, '0');
    console.log(`📊 High score loaded for Level ${levelNumber}: ${levelHighScore}`);
  }
  
  // If level button clicked from modal, directly start the game
  if (fromModal) {
    console.log(`🎮 Starting game directly from level button click`);
    startSelectedLevel();
  }
}

function startSelectedLevel(e) {
  if (e) e.stopPropagation();
  
  // Dismiss any active popups (game over, next level buttons) before starting new level
  if (gameOverPopUp && gameOverPopUp.style.opacity !== '0') {
    gsap.to(gameOverPopUp, { duration: 0.2, scale: 0, opacity: 0, ease: 'power2.in', onComplete: () => {
      gameOverPopUp.style.pointerEvents = 'none';
    }});
  }
  if (playAgainButton && playAgainButton.style.opacity !== '0') {
    gsap.to(playAgainButton, { duration: 0.2, scale: 0, opacity: 0, ease: 'power2.in', onComplete: () => {
      playAgainButton.style.pointerEvents = 'none';
    }});
  }
  if (nextLevelButton && nextLevelButton.style.opacity !== '0') {
    gsap.to(nextLevelButton, { duration: 0.2, scale: 0, opacity: 0, ease: 'power2.in', onComplete: () => {
      nextLevelButton.style.pointerEvents = 'none';
    }});
  }
  console.log('🧹 Dismissed any active popups before starting new level');
  
  // Validate that a level is selected
  if (!selectedLevelInFreeplay || selectedLevelInFreeplay < 1 || selectedLevelInFreeplay > 4) {
    console.warn('⚠️ No valid level selected. Please click a level button first.');
    return;
  }
  
  console.log(`🎮 USER SELECTED LEVEL: ${selectedLevelInFreeplay}`);
  console.log(`📍 selectedLevelInFreeplay variable = ${selectedLevelInFreeplay}`);
  
  console.log(`🎮 Starting level ${selectedLevelInFreeplay} from freeplay selection`);
  
  // Clear duckArray to remove existing ducks from screen
  duckArray.splice(0);
  console.log('🦆 Cleared duck array for freeplay');
  
  // Reset score and inning state for fresh level start
  score = 0;
  strikes = 0;
  inning = 1;
  inning1Score = 0;
  inning2Score = 0;
  inning3Score = 0;
  inningStartScores = [0, 0, 0];
  gameScore.textContent = String(score).padStart(4, '0');
  inn1Score.textContent = String(0).padStart(4, '0');
  inn2Score.textContent = String(0).padStart(4, '0');
  inn3Score.textContent = String(0).padStart(4, '0');
  console.log('🎯 Score, strikes, and inning displays reset to 0');
  
  // Clear keyboard tracking state to prevent gate color desync
  keysPressed.clear();
  groupKeysPressed['1'].clear();
  groupKeysPressed['2'].clear();
  groupKeysPressed['3'].clear();
  groupKeysPressed['4'].clear();
  tripleSelected['1'] = false;
  tripleSelected['2'] = false;
  tripleSelected['3'] = false;
  tripleSelected['4'] = false;
  console.log('🎮 Cleared keyboard state tracking for fresh level start');  
  
  // Check "don't show again" checkbox
  // Disabled: always show freeplay modal
  // if (dontShowCheckbox && dontShowCheckbox.checked) {
  //   freeplayModalShown = true;
  //   console.log(`✔️ "Don't show again" checked - freeplay modal will not appear on next level 4 completion`);
  // }
  
  // Hide modal
  hideFreeplayModal();
  
  // Fade to black transition before starting game
  if (selectedLevelInFreeplay && selectedLevelInFreeplay >= 1 && selectedLevelInFreeplay <= 4) {
    // Create temporary overlay for fade effect
    const fadeOverlay = document.createElement('div');
    fadeOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: black;
      opacity: 0;
      z-index: 999;
      pointer-events: none;
    `;
    document.body.appendChild(fadeOverlay);
    
    // Fade to black (doubled duration to 0.8s)
    gsap.to(fadeOverlay, {
      opacity: 1,
      duration: 0.8,
      onStart: () => {
        // Show the level graphic while fading to black
        const levelGraphic = document.getElementById(`l${selectedLevelInFreeplay}LargeGraphic`);
        if (levelGraphic) {
          gsap.fromTo(levelGraphic,
            { opacity: 0, scale: 0 },
            { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.7)' }
          );
        }
      },
      onComplete: () => {
        // Start level while screen is black
        transitionToLevel(selectedLevelInFreeplay);
        isShowingLevelPopup = false;
        isRunning = true;
        
        // Re-enable pause button when freeplay modal closes and game starts
        pauseButton.disabled = false;
        pauseButton.style.opacity = '1';
        pauseButton.style.cursor = 'pointer';
        console.log('🔓 Pause button re-enabled after freeplay modal');
        
        // Re-enable game manual button when freeplay modal closes and game starts
        gameManualButton.disabled = false;
        gameManualButton.style.opacity = '1';
        gameManualButton.style.cursor = 'pointer';
        console.log('🔓 Game manual button re-enabled after freeplay modal');
        
        // Re-enable restart button when freeplay modal closes and game starts
        const restartGameButton4 = document.getElementById('restartGame-button');
        if (restartGameButton4) {
          restartGameButton4.disabled = false;
          restartGameButton4.style.opacity = '1';
          restartGameButton4.style.cursor = 'pointer';
          console.log('🔓 Restart button re-enabled after freeplay modal');
        }
        
        // Reset pause button to running state (in case previous game was paused)
        if (pauseButton) {
          pauseButton.classList.remove('paused');
          pauseButton.classList.add('running');
          pauseButton.textContent = 'PAUSE';
          console.log('✅ Pause button reset to running state');
        }
        
        // Update button appearances to sync with new game state
        updatePauseButtonAppearance();
        updateMuteButtonAppearance();
        
        // Re-display the high score after transition (in case it was reset)
        const levelHighScore = highScoreArray[selectedLevelInFreeplay - 1];
        hiScore = levelHighScore;  // Update hiScore variable, not just display
        const gameHiScore = document.getElementById('gameHiScore');
        if (gameHiScore) {
          gameHiScore.textContent = String(levelHighScore).padStart(4, '0');
          console.log(`📊 High score restored for Level ${selectedLevelInFreeplay}: ${levelHighScore} (hiScore var set to: ${hiScore})`);
        }
        
        // Restart spawn interval
        clearInterval(spawnIntervalId);
        console.log(`🔄 Starting level ${selectedLevelInFreeplay}`);
        spawnOneDuck();
        spawnIntervalId = setInterval(spawnOneDuck, spawnSpeed);
        
        // Fade from black (doubled duration to 0.8s)
        gsap.to(fadeOverlay, {
          opacity: 0,
          duration: 0.8,
          onStart: () => {
            // Hide the level graphic as we fade back in
            const levelGraphic = document.getElementById(`l${selectedLevelInFreeplay}LargeGraphic`);
            if (levelGraphic) {
              gsap.to(levelGraphic, {
                opacity: 0,
                scale: 0,
                duration: 0.8
              });
            }
          },
          onComplete: () => {
            fadeOverlay.remove();
          }
        });
      }
    });
  }
}

// Check if hiScore threshold met for level up
function checkLevelUp() {
  if (!isShowingLevelPopup) {
    const currentConfig = levelConfig[currentLevel];
    if (hiScore >= currentConfig.threshold) {
      if (currentLevel < 4 && !levelUnlocked[currentLevel]) {
        // Levels 1-3: Show popup for completed level, then progress
        levelUnlocked[currentLevel] = true;
        highScoreArray[currentLevel - 1] = hiScore;
        showLevelPopup(currentLevel);
      } else if (currentLevel === 4 && !isInFreeplayMode) {
        // Level 4: Enter freeplay mode (show level select + confetti)
        levelUnlocked[currentLevel] = true;
        highScoreArray[currentLevel - 1] = hiScore;
        isInFreeplayMode = true;
        showLevelPopup(currentLevel);
      }
    }
  }
}

// Level transition function
function transitionToLevel(newLevel) {
  console.log(`🎮 LEVEL UP! Transitioning to Level ${newLevel}`);
  const previousLevel = currentLevel;
  
  // Check music slider and sync volume
  const musicSlider = document.getElementById('volumeMusic');
  const musicVolume = musicSlider ? parseInt(musicSlider.value) / 100 : 0.5;
  
  // Stop all music loops first
  musicLoop1.stop();
  musicLoop2.stop();
  
  // If slider is muted, skip music; otherwise start appropriate music
  if (musicVolume > 0) {
    if (isInFreeplayMode) {
      // In freeplay mode, use musicLoop2
      musicLoop2.volume(musicVolume).play();
      console.log(`🎵 Freeplay mode: musicLoop2 started at volume ${musicVolume}`);
    } else {
      // In normal mode, use musicLoop1
      musicLoop1.volume(musicVolume).play();
      console.log(`🎵 Normal mode: musicLoop1 started at volume ${musicVolume}`);
    }
  } else {
    console.log('🔇 Music muted - no music playing');
  }
  
  // Clear ducks and particles for fresh start
  duckArray.length = 0;
  collisionParticles.length = 0;
  console.log(`🧹 transitionToLevel(${newLevel}): Cleared duckArray and particles`);
  
  // Reset strikes
  strikes = 0;
  strkBox1.style.display = 'block';
  strkBox2.style.display = 'block';
  strkBox3.style.display = 'block';
  
  if (window.gsap) {
    gsap.to(strike1Image, { duration: 0.2, opacity: 0, ease: 'power2.in' });
    gsap.to(strike2Image, { duration: 0.2, opacity: 0, ease: 'power2.in' });
    gsap.to(strike3Image, { duration: 0.2, opacity: 0, ease: 'power2.in' });
  } else {
    strike1Image.style.opacity = '0';
    strike2Image.style.opacity = '0';
    strike3Image.style.opacity = '0';
  }
  
  // Save previous level's high score before switching level
  if (previousLevel >= 1 && previousLevel <= highScoreArray.length) {
    if (hiScore > highScoreArray[previousLevel - 1]) {
      highScoreArray[previousLevel - 1] = hiScore;
    }
  }

  // Update current level
  currentLevel = newLevel;
  console.log(`✅ CURRENT LEVEL NOW SET TO: ${currentLevel}`);
  
  // Get level config
  const config = levelConfig[newLevel];
  
  // Swap background for Level 3+
  if (newLevel >= 3) {
    currentBackground = backgroundL2;
    console.log(`🌆 Background swapped to Level 2 background (currently in Level ${currentLevel})`);
  } else {
    currentBackground = backgroundL1;  // Reset to Level 1 background for levels 1-2
    console.log(`🌆 Level ${currentLevel} uses Level 1 background (currentBackground set to backgroundL1)`);
  }
  
  // Change spawn speed
  console.log(`🌟 transitionToLevel(${newLevel}): Config spawnSpeed = ${config.spawnSpeed}ms`);
  changeSpawnSpeed(config.spawnSpeed);
  
  // Change duck velocity
  console.log(`🌟 transitionToLevel(${newLevel}): Config duckVelocity = ${config.duckVelocity}`);
  changeDuckVelocity(config.duckVelocity);
  
  // Update level graphic with animation
  const graphicMap = {
    1: level1Graphic,
    2: level2Graphic,
    3: level3Graphic,
    4: level4Graphic
  };
  currentLevelGraphic = graphicMap[newLevel];
  
  if (window.gsap) {
    gsap.set(levelGraphicAnim, { scale: 2, opacity: 0 });
    gsap.to(levelGraphicAnim, { 
      duration: 1, 
      scale: 1, 
      opacity: 1, 
      ease: 'back.out(1.7)'
    });
  }
  
  // Play level-up sound (quack)
  playAgain.play();
  
  // Reset score and hiScore for new level
  score = 0;
  hiScore = 0;
  const gameScore = document.getElementById('gameScore');
  gameScore.textContent = String(0).padStart(4, '0');
  const gameHiScore = document.getElementById('gameHiScore');
  gameHiScore.textContent = String(0).padStart(4, '0');
  
  console.log(`✅ Level ${newLevel} started! Spawn speed: ${config.spawnSpeed}ms`);
}



  /////////////////////////////////////////////////////////////////////////////////////
 ////////////////////////////////////////////////////////////////////////////////////// 







  
function drawStaticElements() {
    // Draw bridges and gates (these stay on top of ducks)
    ctx.drawImage(bridgeLeft, 247, 470, 215, 215*0.951742); // aspect 0.951742
    ctx.drawImage(bridgeRight, 1629, 223, 195, 195*0.951742); // aspect 0.951742
    
    // Draw level graphic with animated scale and opacity
    ctx.save();
    ctx.globalAlpha = levelGraphicAnim.opacity;
    const centerX = 720 + 50; // 720 + 100/2
    const centerY = 130 + 50; // 130 + 100/2
    ctx.translate(centerX, centerY);
    ctx.scale(levelGraphicAnim.scale, levelGraphicAnim.scale);
    ctx.translate(-centerX, -centerY);
    ctx.drawImage(currentLevelGraphic, 730, 110, 110, 110);
    ctx.restore();
    
  

    gateL.drawGate();
    gateLC.drawGate();
    gateRC.drawGate();
    gateR.drawGate(); 

    ctx.drawImage(gateGirder, 450,990,192,47); // girder gate 1
    ctx.drawImage(gateGirder, 715,990,192,47); //girder gate 2
    ctx.drawImage(gateGirder, 1023,990,192,47); //girder gate 3
    ctx.drawImage(gateGirder, 1335,990,192,47); //girder gate 4
}

function animate() {
  // Always request next frame (so sprite animation continues during pause)
  requestAnimationFrame(animate);
    
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(currentBackground, 0, 0, canvas.width, canvas.height);
    
  // Update sprite animation EVEN WHEN GAME IS PAUSED
  if (isShowingLevelPopup && spriteAnimation.isPlaying) {
    spriteAnimation.update(performance.now());
  }
    
  // Only run game logic when game is running
  if (isRunning) {
    // Check for level up (continuous monitoring)
    checkLevelUp();

    // Update all ducks (movement and collision)
    for (let i = 0; i < duckArray.length; i++) {
      const duck = duckArray[i];
      duck.update();

      // Check for collisions with gates
      if (checkCollisions(duck, i)) {
        i--; //i-- decrements i to check the new element at the same index.
        continue;
      }

      if (duck.y > canvas.height) {
        duckArray.splice(i, 1); //duckArray.splice(i, 1) removes one element at the current index i
        i--; //i-- decrements i to check the new element at the same index.
      }
    }
        
    // Update and draw collision particles
    updateCollisionParticles();
  }
  
  // Draw all ducks (always, even during pause so they remain visible)
  for (let i = 0; i < duckArray.length; i++) {
    const duck = duckArray[i];
    duck.draw();
  }
    
  // Draw static elements after ducks (top layer)
  drawStaticElements();
  
  // Draw sprite animation overlay on level popup (playing or holding last frame)
  if (isShowingLevelPopup && (spriteAnimation.isPlaying || spriteAnimation.holdLastFrame) && spriteCtx) {
    spriteCtx.clearRect(0, 0, spriteCanvas.width, spriteCanvas.height);
    spriteAnimation.draw(spriteCtx, 855, 390, 205, 272); // centered on popup
  }
  
  // Update and render confetti AFTER sprite animation (so it draws on top)
  if (confettiParticles.length > 0) {
    updateConfetti();
  }
}



// setup background
const backgroundL1 = new Image();
backgroundL1.src = "assets/backgroundL1c.png"; // background base layer

const backgroundL2 = new Image();
backgroundL2.src = "assets/backgroundL2c.png"; // background base layer


//setup left bridge
const bridgeLeft = new Image();
bridgeLeft.src = "assets/bridge left.png";

//setup right bridge
const bridgeRight = new Image();
bridgeRight.src = "assets/bridge right.png";

const gateGirder = new Image();
gateGirder.src ="assets/gate_girder.png";

const scoreBoardBck = new Image();
scoreBoardBck.src = "assets/scoreBoardBck.png";

//level graphics
const level1Graphic = new Image();
level1Graphic.src = "assets/gameLevel1.png";

const level2Graphic = new Image();
level2Graphic.src = "assets/gameLevel2.png";

const level3Graphic = new Image();
level3Graphic.src = "assets/gameLevel3.png";

const level4Graphic = new Image();
level4Graphic.src = "assets/gameLevel4.png";

// Set initial level graphic and background after all graphics are defined
currentLevelGraphic = level1Graphic;
currentBackground = backgroundL1;


///////////////////////////////////////////////////////////////////////////////////////////////////////////
// this function sets up the guide paths on the canvas from svgs defined in the html file
function drawPath(canvasPath){

// 2. Save the current canvas state (important for transformations)
ctx.save();
const scaleFactor = 1;

// 3. Apply the scaling transformation to the context
ctx.scale(scaleFactor, scaleFactor); // Scales everything drawn *after* this call
ctx.translate(0,0); // -30 is to offset svg paths to better match canvas 

// 4. (Optional) Set styling properties for the fill or stroke
ctx.fillStyle = "transparent"; // Red fill color
ctx.strokeStyle = "#000000"; // Black stroke color
ctx.lineWidth = 0.1; // Stroke width

// 5. Fill or stroke the path on the canvas
 ctx.fill(canvasPath); // Fills the shape defined by the path
ctx.stroke(canvasPath); // Draws the outline of the path

// 5. Restore the context to its state before scaling (optional, good practice)
ctx.restore();
//console.log("done")
}


///////////////////////////////////////////////////////////////////////////////////////////////////////////
//function to draw the initial gates 



//calls function above to set up motion curves for ducks
drawPath(pathL);
drawPath(pathLCenter); 
drawPath(pathR);
drawPath(pathRCenter);

// Draw initial state of bridges and gates before animation loop starts
ctx.drawImage(backgroundL1, 0, 0, canvas.width, canvas.height);
drawStaticElements();

//////////////////////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////////////////////
spawnDucks();

// Restore game state if returning from manual (after all variables are initialized)
restoreIfNeeded();

animate();



//////////////////////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////////////////////



////////////////////////button ids /////////////////////////////

// Map keys to button IDs
const keyToButton = {
  'a': 'key-a',
  's': 'key-s',
  'd': 'key-d',
  'z': 'key-z',
  'x': 'key-x',
  'c': 'key-c',
  ',': 'key-comma',
  '.': 'key-period',
  '/': 'key-slash',
  'l': 'key-l',
  ';': 'key-semicolon',
  "'": 'key-quote'
};

// Track the last selected button in each group
const selectedInGroup = {
  '1': null,
  '2': null,
  '3': null,
  '4': null
};

// Track which keys are currently held down
const keysPressed = new Set();

// Track the last pressed key in each group
const lastPressedKey = {
  '1': null,
  '2': null,
  '3': null,
  '4': null
};

// Track if all 3 buttons in a group are currently selected (persisting state)
const tripleSelected = {
  '1': false,
  '2': false,
  '3': false,
  '4': false
};

// Define button groups with their keys
const buttonGroups = {
  '1': ['a', 's', 'd'],
  '2': ['z', 'x', 'c'],
  '3': [',', '.', '/'],
  '4': ['l', ';', "'"]
};

// Define color mapping for each group
// Index 0 = red, 1 = lime, 2 = blue, 3 = black (all keys pressed)
const gateColorMap = {
  '1': { keys: ['a', 's', 'd'], gate: gateL, colors: ['red', 'lime', 'blue'] },
  '2': { keys: ['z', 'x', 'c'], gate: gateLC, colors: ['red', 'lime', 'blue'] },
  '3': { keys: [',', '.', '/'], gate: gateRC, colors: ['red', 'lime', 'blue'] },
  '4': { keys: ['l', ';', "'"], gate: gateR, colors: ['red', 'lime', 'blue'] }
};

// Track which keys are pressed for each group (to detect when all are pressed)
const groupKeysPressed = {
  '1': new Set(),
  '2': new Set(),
  '3': new Set(),
  '4': new Set()
};

// Function to update gate color based on pressed keys in a group
function updateGateColor(group) {
  const mapping = gateColorMap[group];
  const gate = mapping.gate;
  const pressedKeys = groupKeysPressed[group];
  
  // Check if all keys in the group are pressed
  if (mapping.keys.every(key => pressedKeys.has(key))) {
    gate.color = 'black';
    gate.selected = true;
  } else if (pressedKeys.size > 0) {
    // Find which key was pressed and set color accordingly
    for (let i = 0; i < mapping.keys.length; i++) {
      if (pressedKeys.has(mapping.keys[i])) {
        gate.color = mapping.colors[i];
        gate.selected = true;
        break; // Use the first pressed key's color
      }
    }
  } else {
    // No keys pressed - deselect
    gate.selected = false;
  }
}

// Check if all buttons in a group are pressed
function areAllButtonsPressed(group) {
  const keys = buttonGroups[group];
  return keys.every(key => keysPressed.has(key));
}

// Update active states for a group based on which keys are pressed
function updateGroupActive(group) {
  const keys = buttonGroups[group];
  const allPressed = areAllButtonsPressed(group);
  
  if (allPressed) {
    // All three pressed: add active to all buttons and mark as triple selected
    keys.forEach(key => {
      const buttonId = keyToButton[key];
      const button = document.getElementById(buttonId);
      button.classList.add('active');
    });
    tripleSelected[group] = true;
  } else if (tripleSelected[group]) {
    // Triple was selected but not all keys pressed now - keep the triple selected
    keys.forEach(key => {
      const buttonId = keyToButton[key];
      const button = document.getElementById(buttonId);
      button.classList.add('active');
    });
  } else {
    // Not all pressed and not triple selected: remove active from all, then add to last pressed
    keys.forEach(key => {
      const buttonId = keyToButton[key];
      const button = document.getElementById(buttonId);
      button.classList.remove('active');
    });
    
    // Add active to the last pressed key in this group
    if (lastPressedKey[group]) {
      const buttonId = keyToButton[lastPressedKey[group]];
      const button = document.getElementById(buttonId);
      button.classList.add('active');
      selectedInGroup[group] = button;

console.log(` the button id of this key =${buttonId}`);
console.log(`button = document.getElementById(buttonId); = ${button}`);


    }
  }
}

// Initialize radio button behavior
const radioButtons = document.querySelectorAll('.radio-button');

radioButtons.forEach(button => {
  button.addEventListener('click', (e) => {
    const group = button.dataset.group;
    
    // Deselect previous button in this group
    if (selectedInGroup[group]) {
      selectedInGroup[group].classList.remove('active');
    }
    
    // Select current button
    button.classList.add('active');
    selectedInGroup[group] = button;
  });
});

// Prevent space bar from activating buttons (especially nextLevelButton during popup)
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && isShowingLevelPopup) {
    e.preventDefault(); // Stop space from triggering button click
  }
});

// Keyboard support with multi-key detection
document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  const buttonId = keyToButton[key];
  
  if (buttonId) {
    const button = document.getElementById(buttonId);
    if (button && button.classList.contains('radio-button')) {
      const group = button.dataset.group;
      
      // If triple was selected and new key pressed, clear it
      if (tripleSelected[group] && keysPressed.size === 0) {
        tripleSelected[group] = false;
      }
      
      if (!keysPressed.has(key)) {
        keysPressed.add(key);
        groupKeysPressed[group].add(key);
        lastPressedKey[group] = key;
        updateGroupActive(group);
        updateGateColor(group);
      }
    }
  }
});

document.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  const buttonId = keyToButton[key];
  
  if (buttonId) {
    const button = document.getElementById(buttonId);
    if (button && button.classList.contains('radio-button')) {
      keysPressed.delete(key);
      const group = button.dataset.group;
      groupKeysPressed[group].delete(key);
      
      // If triple was selected, persist the black gate state
      if (tripleSelected[group]) {
        const mapping = gateColorMap[group];
        const gate = mapping.gate;
        gate.color = 'black';
        gate.selected = false; // Remove the highlight border when keys are released
        
        const keys = buttonGroups[group];
        keys.forEach(k => {
          const btnId = keyToButton[k];
          const btn = document.getElementById(btnId);
          btn.classList.add('active');
        });
      } else {
        // Update gate color after key release
        updateGateColor(group);
        
        if (keysPressed.size > 0) {
          // Still have other keys pressed
          updateGroupActive(group);
        } else {
          // No keys pressed - show last selected or nothing
          const keys = buttonGroups[group];
          keys.forEach(k => {
            const btnId = keyToButton[k];
            const btn = document.getElementById(btnId);
            btn.classList.remove('active');
          });
          
          if (selectedInGroup[group]) {
            selectedInGroup[group].classList.add('active');
          }
        }
      }
    }
  }
});




//// default initial button selections to relflect current gate selections /////////////////////////////


/////////////////////// a => red gate 1 /////////
const keyA = document.getElementById('key-a');
keyA.classList.add('active');

/////////////////////// x => lime gate 2 /////////
const keyX = document.getElementById('key-x');
keyX.classList.add('active');

/////////////////////// single quote => blue gate 3 /////////

const keySlash = document.getElementById('key-slash');
keySlash.classList.add('active');


/////////////////////// 3 buttons down comma, period, slash  black gate 4 /////////

const keyL = document.getElementById('key-l');
keyL.classList.add('active');

const keySemicolon = document.getElementById('key-semicolon');
keySemicolon.classList.add('active');

const keyQuote = document.getElementById('key-quote');
keyQuote.classList.add('active');


////////////////////////////////////////////////////////

// Inside your collision detection function:
function handleCollision(collisionX, collisionY,color) {
    // Trigger the particle effect
    handleCollisionEffect(collisionX, collisionY,color);
}

/*---------------------------------------volume slider logic -----------------------------------------*/

// Refactored to support multiple sliders with Howler group control
function createVolumeSlider(inputId, howlGroup = null) {
  const input = document.getElementById(inputId);
  const container = input.closest('.musicSlider');
  const svg = container.querySelector('svg');
  const alls = Array.from(container.querySelectorAll('.low, .medium, .high, .mute'));
  let lastLevel = 50;

  function updateVolDisplay(val) {
    alls.forEach(elem => elem.classList.add('hidden'));
    
    if (val === 0) {
      alls[3].classList.remove('hidden'); // Show mute icon
    } else {
      const level = val >= 70 ? 3 : (val >= 30 ? 2 : 1);
      for (let i = 0; i < level; i++) {
        alls[i].classList.remove('hidden');
      }
    }
    
    const normalizedVol = val / 100;
    
    // Update Howler group if provided
    if (howlGroup) {
      howlGroup.forEach(sound => sound.volume(normalizedVol));
    }
    
    console.log(`${inputId} Volume: ${val}`);
    
    // Return the normalized volume for Howler (0.0 to 1.0)
    return normalizedVol;
  }

  input.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    if (val > 0) {
      lastLevel = val;
    }
    updateVolDisplay(val);
  });

  svg.addEventListener('click', () => {
    const val = parseInt(input.value);
    input.value = val === 0 ? lastLevel : 0;
    updateVolDisplay(parseInt(input.value));
  });

  updateVolDisplay(input.value);

  // Return API to get/set volume
  return {
    getValue: () => parseInt(input.value) / 100,
    setValue: (val) => {
      input.value = Math.round(val * 100);
      updateVolDisplay(input.value);
    }
  };
}

// Create sliders with their respective Howler groups
const musicVolumeSlider = createVolumeSlider('volumeMusic', musicGroup);
const sfxVolumeSlider = createVolumeSlider('volumeSFX', sfxGroup);
