import React from "react";
import "./resume.css";
import Data from "./Data";
import Card from "./Card";
import { useSystemSettings } from "../../context/systemSetting.context";
import { getSetting } from "../../utils/file";
import { slugs } from "../../constants";

const Resume = () => {
    const values = useSystemSettings()
    const educations =getSetting(values || [], slugs.Education)?.subSetting || []
    const WorkExperience =getSetting(values || [], slugs.WorkExperience)?.subSetting || []


  return (
    <section className="resume container section" id="resume">
      <h2 className="section__title">Experience</h2>

      <div className="resume__container grid">
        <div className="timeline grid">
          {educations.map((val, id) => {
              return (
                <Card
                  key={id}
                  icon={'icon-graduation'}
                  title={val.title}
                  year={val.detail}
                  desc={val.description}
                />
              );
          })}
        </div>

        <div className="timeline grid">
          {WorkExperience.map((val, index) => {
              return (
                <Card
                  key={index}
                  icon={'icon-briefcase'}
                  title={val.title}
                  year={val.detail}
                  desc={val.description}
                />
              );
          })}
        </div>
      </div>
    </section>
  );
};

export default Resume;
