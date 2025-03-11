import React from 'react'
import loti_dashboard from '../assets/loti_file_3.json'
import Lottie from 'react-lottie';

const LottieFile = () => {

    // Lottie animation options
    const defaultOptions = {
        loop: true,
        autoplay: true,
        animationData: loti_dashboard,
        rendererSettings: {
            preserveAspectRatio: 'xMidYMid slice'
        }
    };

    return (
        <>
            <div className="absolute inset-0 z-0 opacity-60">
                <Lottie options={defaultOptions} height="100vh" width="100vw" className="overflow-hidden"/>
            </div>
        </>
    )
}

export default LottieFile