/**
 * Alexa Skill: Free White Noise
 *
 * Plays a white noise audio file on loop indefinitely until the user
 * says "Alexa, stop." Uses the AudioPlayer interface for long-form
 * audio playback with automatic re-queuing for seamless looping.
 *
 * Invocation: "Alexa, play free white noise"
 *             "Alexa, open free white noise"
 */

const Alexa = require("ask-sdk-core");

// ──────────────────────────────────────────────
// IMPORTANT: Replace this URL with your own hosted MP3 URL.
// The URL MUST be HTTPS and publicly accessible.
// Options for hosting:
//   - Amazon S3 (with CloudFront)
//   - Any static file host that supports HTTPS
// ──────────────────────────────────────────────
const AUDIO_URL =
  "https://raw.githubusercontent.com/KOVIKO/alexa-free-white-noise/main/white_noise.mp3";

const AUDIO_TOKEN = "white-noise-track-1";

// ── Launch & Play ────────────────────────────

const LaunchRequestHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) === "LaunchRequest"
    );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak("Starting white noise.")
      .addAudioPlayerPlayDirective("REPLACE_ALL", AUDIO_URL, AUDIO_TOKEN, 0)
      .withShouldEndSession(true)
      .getResponse();
  },
};

const PlayWhiteNoiseIntentHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) === "IntentRequest" &&
      Alexa.getIntentName(handlerInput.requestEnvelope) ===
        "PlayWhiteNoiseIntent"
    );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak("Starting white noise.")
      .addAudioPlayerPlayDirective("REPLACE_ALL", AUDIO_URL, AUDIO_TOKEN, 0)
      .withShouldEndSession(true)
      .getResponse();
  },
};

// ── Audio Playback Events (loop forever) ─────

const PlaybackNearlyFinishedHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) ===
      "AudioPlayer.PlaybackNearlyFinished"
    );
  },
  handle(handlerInput) {
    // Re-enqueue the same track so it loops seamlessly
    return handlerInput.responseBuilder
      .addAudioPlayerPlayDirective(
        "ENQUEUE",
        AUDIO_URL,
        AUDIO_TOKEN + "-next",
        0,
        AUDIO_TOKEN // expectedPreviousToken
      )
      .getResponse();
  },
};

const PlaybackStartedHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) ===
      "AudioPlayer.PlaybackStarted"
    );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.getResponse();
  },
};

const PlaybackStoppedHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) ===
      "AudioPlayer.PlaybackStopped"
    );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.getResponse();
  },
};

const PlaybackFinishedHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) ===
      "AudioPlayer.PlaybackFinished"
    );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.getResponse();
  },
};

const PlaybackFailedHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) ===
      "AudioPlayer.PlaybackFailed"
    );
  },
  handle(handlerInput) {
    console.log(
      "Playback failed:",
      JSON.stringify(handlerInput.requestEnvelope.request.error)
    );
    return handlerInput.responseBuilder.getResponse();
  },
};

// ── Built-in Intents (Stop, Pause, Resume, Help, Cancel) ──

const PauseIntentHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) === "IntentRequest" &&
      (Alexa.getIntentName(handlerInput.requestEnvelope) ===
        "AMAZON.PauseIntent" ||
        Alexa.getIntentName(handlerInput.requestEnvelope) ===
          "AMAZON.StopIntent" ||
        Alexa.getIntentName(handlerInput.requestEnvelope) ===
          "AMAZON.CancelIntent")
    );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .addAudioPlayerStopDirective()
      .getResponse();
  },
};

const ResumeIntentHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) === "IntentRequest" &&
      Alexa.getIntentName(handlerInput.requestEnvelope) ===
        "AMAZON.ResumeIntent"
    );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .addAudioPlayerPlayDirective("REPLACE_ALL", AUDIO_URL, AUDIO_TOKEN, 0)
      .getResponse();
  },
};

const HelpIntentHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) === "IntentRequest" &&
      Alexa.getIntentName(handlerInput.requestEnvelope) === "AMAZON.HelpIntent"
    );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak(
        "This skill plays white noise to help you relax or sleep. " +
          "Just say play, and I will start. Say stop to turn it off."
      )
      .reprompt("Say play to start white noise.")
      .getResponse();
  },
};

// ── System Handlers ──────────────────────────

const SystemExceptionHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) ===
      "System.ExceptionEncountered"
    );
  },
  handle(handlerInput) {
    console.log(
      "System exception:",
      JSON.stringify(handlerInput.requestEnvelope.request)
    );
    return handlerInput.responseBuilder.getResponse();
  },
};

const SessionEndedRequestHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) ===
      "SessionEndedRequest"
    );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.getResponse();
  },
};

const ErrorHandler = {
  canHandle() {
    return true;
  },
  handle(handlerInput, error) {
    console.log(`Error handled: ${error.message}`);
    return handlerInput.responseBuilder
      .speak("Sorry, something went wrong. Please try again.")
      .getResponse();
  },
};

// ── Skill Builder ────────────────────────────

exports.handler = Alexa.SkillBuilders.custom()
  .addRequestHandlers(
    LaunchRequestHandler,
    PlayWhiteNoiseIntentHandler,
    PlaybackNearlyFinishedHandler,
    PlaybackStartedHandler,
    PlaybackStoppedHandler,
    PlaybackFinishedHandler,
    PlaybackFailedHandler,
    PauseIntentHandler,
    ResumeIntentHandler,
    HelpIntentHandler,
    SystemExceptionHandler,
    SessionEndedRequestHandler
  )
  .addErrorHandlers(ErrorHandler)
  .lambda();
