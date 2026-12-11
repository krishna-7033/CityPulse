import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
} from "react-simple-maps";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import "./IndiaMap.css";
import { useState } from "react";

// India coordinates: [longitude, latitude]
const CITY_COORDINATES = {
  delhi: [77.209, 28.6139],
  mumbai: [72.8777, 19.076],
  kishanganj: [87.95, 26.1],
  shimla: [77.1734, 31.1048],
  bengaluru: [77.5946, 12.9716],
  bangalore: [77.5946, 12.9716],
  kolkata: [88.3639, 22.5726],
  chennai: [80.2707, 13.0827],
  hyderabad: [78.4867, 17.385],
  pune: [73.8567, 18.5204],
  jaipur: [75.7873, 26.9124],
  lucknow: [80.9462, 26.8467],
  chandigarh: [76.7794, 30.7333],
  ahmedabad: [72.5714, 23.0225],
  patna: [85.1376, 25.5941],
  bhopal: [77.4126, 23.2599],
  indore: [75.8577, 22.7196],
  guwahati: [91.7362, 26.1445],
  srinagar: [74.7973, 34.0837],
  dehradun: [78.0322, 30.3165],
  surat: [72.8311, 21.1702],
  nagpur: [79.0882, 21.1458],
  kochi: [76.2673, 9.9312],
  visakhapatnam: [83.2185, 17.6868],
  ranchi: [85.3096, 23.3441],
  varanasi: [82.9739, 25.3176],
  amritsar: [74.8723, 31.634],
  kanpur: [80.3319, 26.4499],
  gurgaon: [77.0266, 28.4595],
  gurugram: [77.0266, 28.4595],
};

const indiaFeature = feature(
  worldAtlas,
  worldAtlas.objects.countries,
).features.find((country) => String(country.id) === "356");

const INDIA = {
  type: "FeatureCollection",
  features: indiaFeature ? [indiaFeature] : [],
};

function formatCityName(city) {
  return city.charAt(0).toUpperCase() + city.slice(1);
}

export default function IndiaMap({ cities = [], onCitySelect }) {
  const mappedCities = cities
    .slice(0, 5)
    .map((item) => ({
      ...item,
      coordinates: CITY_COORDINATES[item.city?.trim().toLowerCase()],
    }))
    .filter((item) => item.coordinates);
  
    const [hoveredCity, setHoveredCity] = useState(null);
  return (
    <div className="india-map-panel">
      <div className="india-map-heading">
        <div>
          <span className="india-map-eyebrow">CITYPULSE LIVE</span>
          <h2>India is searching.</h2>
          <p>Explore the cities making the news.</p>
        </div>

        <span className="india-map-live">
          <span className="india-map-live-dot" />
          LIVE
        </span>
      </div>

      <div className="india-map-visual">
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            center: [82.8, 22.5],
            scale: 850,
          }}
          width={500}
          height={520}
          className="india-map-svg"
        >
          <Geographies geography={INDIA}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  className="india-map-country"
                />
              ))
            }
          </Geographies>

          {mappedCities.map((item) => (
            <Marker key={item.city} coordinates={item.coordinates}>
              <g
                className={`india-map-marker ${
                  hoveredCity === item.city ? "is-active" : ""
                }`}
                role="button"
                tabIndex={0}
                aria-label={`Search news for ${formatCityName(item.city)}. ${item.searchCount} searches.`}
                onMouseEnter={() => setHoveredCity(item.city)}
                onMouseLeave={() => setHoveredCity(null)}
                onFocus={() => setHoveredCity(item.city)}
                onBlur={() => setHoveredCity(null)}
                onClick={() => onCitySelect?.(item.city)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onCitySelect?.(item.city);
                  }
                }}
              >
                <circle className="india-map-marker-pulse" r="13" />
                <circle className="india-map-marker-dot" r="5" />

                <text
                  className="india-map-marker-label"
                  y="-15"
                  textAnchor="middle"
                >
                  {formatCityName(item.city)}
                </text>

                <text
                  className="india-map-marker-count"
                  y="25"
                  textAnchor="middle"
                >
                  {item.searchCount} searches
                </text>
              </g>
            </Marker>
          ))}
        </ComposableMap>

        {mappedCities.length === 0 && (
          <div className="india-map-empty">
            City activity will appear here as searches come in.
          </div>
        )}
      </div>

      <div className="india-map-footer">
        <span>TOP SEARCHED CITIES</span>
        <span>Based on searches across CityPulse</span>
      </div>
    </div>
  );
}
