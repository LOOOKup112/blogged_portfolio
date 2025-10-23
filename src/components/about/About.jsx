import React from "react";
import "./about.css";
import Image from "../../assets/avatar-2.svg";
import { useSystemSettings } from "../../context/systemSetting.context";
import { completeFileLink, getSetting } from "../../utils/file";
import { slugs } from "../../constants";
//import AboutBox from "./AboutBox";
//import ScrollDown from '../../components/home/ScrollDown';


const About = () => {
    const values = useSystemSettings()
    const subSettings =getSetting(values || [], slugs.AboutMe)?.subSetting
      const profileImage =completeFileLink(getSetting(values || [], slugs.ProfileImage)?.file)
    const AboutMeDescription =getSetting(subSettings || [], slugs.AboutMeDescription)?.description
    const subSettingScales = subSettings.filter(ss => ss.slug.includes('scale')) || []

    return (
    <section className="about container section" id="about">
      <h2 className="section__title">About Me</h2>

      <div className="about__container grid">
        <img src={profileImage} alt="" className="about__img" />

        <div className="about__data grid">
          <div className="about__info">
            <p className="about__description">
              {AboutMeDescription}
            </p>
            <a href="" className="btn">
              Download CV
            </a>
          </div>

          <div className="about__skills grid">
            {
              subSettingScales.map(ss => <div className="skills__data">
              <div className="skills__titles">
                <h3 className="skills__name">{ss.description}</h3>
                <span className="skills__number">{ss.detail}%</span>
              </div>

              <div className="skills__bar">
                <span className="skills__percentage development" style={{ width: `${ss.detail}%`}}></span>
              </div>
            </div>)
            }


            {/* <div className="skills__data">
              <div className="skills__titles">
                <h3 className="skills__name">Networking</h3>
                <span className="skills__number">80%</span>
              </div>

              <div className="skills__bar">
                <span className="skills__percentage ui__design"></span>
              </div>
            </div>

            <div className="skills__data">
              <div className="skills__titles">
                <h3 className="skills__name">Deployment</h3>
                <span className="skills__number">60%</span>
              </div>

              <div className="skills__bar">
                <span className="skills__percentage photography"></span>
              </div>
            </div> */}
          </div>
        </div>
       
      </div>

     
    </section>
  );
};

export default About;
