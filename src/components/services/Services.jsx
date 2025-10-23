import "./services.css";
import { useSystemSettings } from "../../context/systemSetting.context";
import { completeFileLink, getSetting } from "../../utils/file";
import { slugs } from "../../constants";

const Services = () => {
  const values = useSystemSettings()
  const subSettings =getSetting(values || [], slugs.Expertise)?.subSetting
  
  return (
    <section className="services container section" id="services">
      <h2 className="section__title">EXPERTISE</h2>

      <div className="services__container grid">
        {subSettings.map(({ id, file, title, description, detail }) => {
          return (
            <div className="services__card" key={id} style={{backgroundColor:{detail}}}>
              <img src={completeFileLink(file)} alt="" className="services__img" />

              <h3 className="services__title">{title}</h3>
              <p className="services__description">{description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Services;
