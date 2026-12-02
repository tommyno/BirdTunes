import React from "react";

import { ExternalLink } from "components/ExternalLink";
import { Flow } from "components/Flow";

export const About: React.FC = () => {
  return (
    <Flow>
      <h2 id="about">About</h2>
      <p>
        BirdTunes lets you explore birds detected at locations around the world.
        See which species have been spotted, listen to their recordings, and
        discover the diversity of birdlife around you.
      </p>

      <p>
        Detections are made with outdoor microphones that continuously listen to
        the environment and use an AI model from{" "}
        <ExternalLink
          href="https://birdnet.cornell.edu/"
          className="link"
        >
          BirdNET
        </ExternalLink>{" "}
        to identify the birds.
      </p>

      <p>
        If you want to get started yourself, you can either get a pre-built
        device like the{" "}
        <ExternalLink
          href="https://www.birdweather.com"
          className="link"
        >
          PUC
        </ExternalLink>{" "}
        or set up a Raspberry Pi with a microphone, and install{" "}
        <ExternalLink
          href="https://github.com/tphakala/birdnet-go"
          className="link"
        >
          BirdNET-Go
        </ExternalLink>
        .
      </p>

      <p>
        BirdTunes is open source and available on{" "}
        <ExternalLink
          href="https://github.com/tommyno/birdtunes"
          className="link"
        >
          Github
        </ExternalLink>{" "}
        and uses data from the{" "}
        <ExternalLink
          href="https://app.birdweather.com"
          className="link"
        >
          BirdWeather API
        </ExternalLink>
        .
      </p>
    </Flow>
  );
};
