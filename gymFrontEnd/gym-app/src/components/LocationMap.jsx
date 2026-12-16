const LocationMap = () => (
    <div className="sg-location-map">
        <iframe
            src="https://maps.google.com/maps?q=Ouled%20Zmam%2C%20Morocco&z=13&output=embed"
            title="Map of the Ouled Zmam area, Morocco"
            width="100%"
            height="100%"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
        />
        <div className="sg-map-caption">
            <span className="sg-map-dot" aria-hidden="true" />
            <span>OULED ZMAM, MOROCCO</span>
            <a href="https://www.google.com/maps/search/?api=1&query=Ouled+Zmam+Morocco" target="_blank" rel="noreferrer">Open larger map ↗</a>
        </div>
    </div>
);

export default LocationMap;
