# Free White Noise — Alexa Skill Setup Guide

This guide walks you through deploying your custom Alexa skill that plays white noise indefinitely. Once set up, just say **"Alexa, play free white noise"** and it will loop until you say **"Alexa, stop."**

---

## What's in this folder

| File / Folder | Purpose |
|---|---|
| `white_noise.mp3` | 60-second white noise audio file (loops seamlessly) |
| `lambda/index.js` | The skill's backend logic (Node.js) |
| `lambda/package.json` | Node.js dependencies |
| `interaction-model.json` | The voice interaction model (intents & utterances) |
| `skill.json` | Skill manifest (metadata, AudioPlayer config) |

---

## Step 1: Create an Amazon Developer Account

If you don't have one, sign up at: https://developer.amazon.com

**Important:** Use the **same Amazon account** that's linked to your Echo device. This lets you test the skill on your own device without publishing it.

---

## Step 2: Host the White Noise MP3

Alexa requires the audio file at a **publicly accessible HTTPS URL**. The easiest free option is a GitHub repo. Since it contains the full skill project, it just looks like a normal side project.

From this folder, run:

```bash
git init
git add .
git commit -m "Alexa white noise skill"
gh repo create alexa-free-white-noise --public --source . --push
```

Your raw audio URL will be:
`https://raw.githubusercontent.com/YOUR-USERNAME/alexa-free-white-noise/main/white_noise.mp3`

Open that URL in a browser to confirm it downloads the MP3. This is the URL you'll use in the next step.

**Alternative:** Any publicly accessible HTTPS URL will work (S3, Cloudflare R2, Firebase Hosting, etc.).

---

## Step 3: Update the Lambda Code

Open `lambda/index.js` and replace this line near the top:

```js
const AUDIO_URL = "https://YOUR-BUCKET.s3.amazonaws.com/white_noise.mp3";
```

with your raw GitHub URL from Step 2, e.g.:

```js
const AUDIO_URL = "https://raw.githubusercontent.com/YOUR-USERNAME/alexa-free-white-noise/main/white_noise.mp3";
```

---

## Step 4: Create the Lambda Function

1. Go to the [AWS Lambda Console](https://console.aws.amazon.com/lambda/)
2. Click **Create function**
3. Choose **Author from scratch**
   - Function name: `FreeWhiteNoise`
   - Runtime: **Node.js 20.x** (or latest)
   - Architecture: x86_64
4. Click **Create function**
5. Upload the code:
   - In the `lambda/` folder on your computer, run:
     ```
     npm install
     ```
   - Then zip the contents (not the folder itself):
     ```
     cd lambda
     zip -r ../free-white-noise-lambda.zip .
     ```
   - In the Lambda console, click **Upload from** → **.zip file** and upload the zip
6. Under **Configuration → General configuration**, set the timeout to **10 seconds**
7. Copy the **Function ARN** from the top-right corner (you'll need it in Step 5)

### Add the Alexa Trigger

1. In your Lambda function, click **Add trigger**
2. Select **Alexa Skills Kit**
3. For the Skill ID, you'll add this after creating the skill in Step 5 (or leave verification disabled for now)
4. Click **Add**

---

## Step 5: Create the Alexa Skill

1. Go to the [Alexa Developer Console](https://developer.amazon.com/alexa/console/ask)
2. Click **Create Skill**
3. Enter the name: **Free White Noise**
4. Choose **Custom** model and **Provision your own** hosting
5. Click **Create Skill**, then choose **Start from Scratch**

### Set the Endpoint

1. In the left sidebar, click **Endpoint**
2. Select **AWS Lambda ARN**
3. Paste your Lambda function ARN from Step 4 into the **Default Region** field
4. Copy the **Skill ID** shown on this page — go back to your Lambda trigger and paste it there
5. Click **Save Endpoints**

### Set Up the Interaction Model

1. In the left sidebar, click **JSON Editor** (under Interaction Model)
2. Replace everything with the contents of `interaction-model.json` from this folder
3. Click **Save Model**
4. Click **Build Model** (wait for it to complete)

### Enable the AudioPlayer Interface

1. In the left sidebar, click **Interfaces**
2. Toggle **Audio Player** to ON
3. Click **Save Interfaces**
4. Rebuild the model if prompted

---

## Step 6: Test It

### In the Developer Console

1. Click the **Test** tab at the top
2. Enable testing in **Development** mode
3. Type or say: **"play free white noise"**
4. You should see the AudioPlayer directive in the response

### On Your Echo Device

Since you're using the same Amazon account, the development skill is automatically available on your Echo devices. Just say:

> **"Alexa, play free white noise"**

To stop:

> **"Alexa, stop"**

---

## Voice Commands Reference

| Command | What it does |
|---|---|
| "Alexa, play free white noise" | Starts white noise |
| "Alexa, open free white noise" | Starts white noise |
| "Alexa, stop" | Stops playback |
| "Alexa, pause" | Pauses playback |
| "Alexa, resume" | Resumes playback |
| "Alexa, help" (while skill is open) | Explains how to use the skill |

---

## Troubleshooting

**Audio won't play?**
- Verify your MP3 URL is HTTPS and publicly accessible (try opening it in a browser)
- Check CloudWatch Logs for your Lambda function for error details

**"Skill not found"?**
- Make sure you're using the same Amazon account on your Echo and in the Developer Console
- Make sure testing is enabled in Development mode

**Audio cuts off or doesn't loop?**
- The `PlaybackNearlyFinished` handler re-queues the track automatically
- Check that the AudioPlayer interface is enabled in your skill settings

---

## Notes

- This skill is for **personal/development use**. You don't need to publish it to the Alexa Skills Store to use it on your own devices.
- The white noise file is 60 seconds long and loops seamlessly via the AudioPlayer's enqueue mechanism.
- Alexa may occasionally insert a very brief silence between loops — this is a platform limitation, but with the crossfade built into the audio file, it should be barely noticeable.
