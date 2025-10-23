import "./home.css";
import HeaderSocials from "./HeaderSocials";
import ScrollDown from "./ScrollDown";
import Shapes from "./Shapes";
import { useSystemSettings } from "../../context/systemSetting.context";
import { completeFileLink, getSetting } from "../../utils/file";
import { slugs } from "../../constants";

const Home = () => {
  const values = useSystemSettings()
  const profileImage =completeFileLink(getSetting(values || [], slugs.ProfileImage)?.file)
  const name =getSetting(values || [], slugs.Name)?.value
  const bio =getSetting(values || [], slugs.Bio)?.value
  const pronoun =getSetting(values || [], slugs.Pronoun)?.value

  return (
    <section className="home container" id="home">
      <div className="intro">
        <img src={profileImage} alt="" className="profile_img" />
        <h1 className="home__name">{name}</h1>
        <span className="home__education">{pronoun}</span>
        <p className="bio">{bio}</p>

        <HeaderSocials />

        <a href="#contact" className="btn">
          Hire Me
        </a>

        {/* <ScrollDown /> */}
      </div>

      <Shapes />
    </section>
  );
};

export default Home;
