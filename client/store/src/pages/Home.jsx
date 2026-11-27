import React from 'react';
import Hero from '../components/home/Hero';
import Steps from '../components/home/Steps';
import Signature from '../components/home/Signature';
import BuildBand from '../components/home/BuildBand';
import Truck from '../components/home/Truck';
import Story from '../components/home/Story';
import './home.css';

export default function Home() {
    return (
        <>
            <Hero />
            <Steps />
            <Signature />
            <BuildBand />
            <Truck />
            <Story />
        </>
    );
}
