import type { Project } from './types'

export const projects: Project[] = [
  {
    id: 'filterpass',
    name: 'FilterPass',
    summary: 'Listens to live audio and scores how likely a voice is to be AI-made.',
    picture: {
      file: 'Filterpass.png',
      alt: 'The FilterPass app during a live session. It reads "Likely synthetic", with a red voice waveform and a confidence score of 0.82.',
    },
    problem:
      'AI-made voices can be hard to tell from real ones, especially on a live call. FilterPass listens in real time and scores how likely a voice is to be synthetic.',
    steps: [
      {
        title: 'Listen',
        body: 'The phone app takes audio from the microphone, or from a call on Android.',
      },
      {
        title: 'Stream',
        body: 'It sends the sound to a detection server in small pieces while you listen.',
      },
      {
        title: 'Score',
        body: 'The score updates as more of the voice is heard, smoothed so it does not jump about.',
      },
    ],
    note: 'A score is a warning, not proof.',
    role: 'I worked on audio augmentation for the training data: noise, reverb, phone-band filtering, codec loss and packet loss. I also benchmarked Wav2Vec2-based models, and handled integration and end-to-end testing.',
    team: 'Built with Jaylou Rasanobe and Khahn Duy Nguyen.',
    challenges: [
      {
        title: 'Real-world audio',
        challenge: 'Phone lines, codecs and background noise all change how a voice sounds.',
        learned: 'To train on audio that sounds like what the model will really hear.',
      },
      {
        title: 'Speed against accuracy',
        challenge:
          'Live detection needs a small, fast model, but ours made more mistakes than the larger ones we compared it with.',
        learned: "How to weigh a model's speed against the mistakes it makes.",
      },
      {
        title: 'Joining it all up',
        challenge: 'The live audio, the server and the model all had to work together in real time.',
        learned: 'To test the whole pipeline from end to end, not just each part.',
      },
    ],
    award: {
      text: 'Best Project Idea, Runner-up at the University of Sydney Coding Fest 2026',
      href: 'https://www.sydney.edu.au/engineering/industry-community/partner-with-us/coding-fest.html',
    },
    stack: ['Python', 'PyTorch', 'Wav2Vec2', 'React Native', 'Expo', 'TypeScript', 'Kotlin'],
    repo: 'https://github.com/MeNMaHomies/filterpass-mobile',
    visual: 'waveform',
  },
  {
    id: 'dns-tunneling-detection',
    name: 'DNS Tunneling Detection',
    summary:
      'Finds data hidden in DNS queries by checking live network traffic with a trained model.',
    picture: {
      file: 'DNS-Tunneling.png',
      alt: 'The DNS Tunnel Detector web app monitoring Wi-Fi. A large green banner gives the latest verdict: "BENIGN".',
    },
    problem:
      'Attackers can hide data or a command channel inside ordinary-looking DNS queries. This UTS project picks those queries out of live network traffic.',
    steps: [
      {
        title: 'Traffic capture',
        label: 'Capture',
        body: 'dumpcap records live traffic in 30-second chunks.',
      },
      {
        title: 'Zeek DNS logs',
        label: 'Zeek logs',
        body: 'Zeek turns each chunk into structured DNS records.',
      },
      {
        title: 'Trained model',
        label: 'Model',
        body: 'A BiLSTM with attention scores each query on its name, its response and how its domain behaved over 60 seconds.',
      },
      {
        title: 'Verdict',
        label: 'Verdict',
        body: 'Scores are averaged per domain, and each minute is marked benign or tunnel.',
      },
    ],
    note: 'Known limits: it can miss tunnel families it was not trained on, and it wrongly flags reverse DNS lookups.',
    role: "I built the traffic capture and Zeek processing, the feature extraction and the live web app. I also trained and evaluated the model on Zeek features, building on a teammate's first version.",
    team: 'A UTS team project.',
    challenges: [
      {
        title: 'False alarms',
        challenge:
          'Harmless wildcard DNS can look a lot like tunneling. Trained without examples of it, the model flagged about half of that traffic.',
        learned: 'That hard examples of normal traffic matter as much as examples of attacks.',
      },
      {
        title: 'Matching live traffic to training data',
        challenge:
          'Live traffic arrives in 30-second chunks, but the model was trained on 60-second windows.',
        learned:
          'To use the same feature code for training and live scoring, so the model sees the same kind of input in both.',
      },
    ],
    stack: ['Python', 'TensorFlow/Keras', 'Zeek', 'Docker', 'Wireshark', 'Flask'],
    repo: 'https://github.com/Ardo007/Internetworking-Project',
    visual: 'pipeline',
  },
]
