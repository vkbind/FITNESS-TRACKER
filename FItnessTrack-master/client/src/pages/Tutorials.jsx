import React from "react";
import styled from "styled-components";

const Container = styled.div`

 padding-top:430px;
 
 padding-left:120px;

 
  display: flex;
  flex-direction: row;   /* vertical stacking */
  gap: 40px;
  align-items: center;

  overflow-y: auto;
  background: ${({ theme }) => theme.bg || "#f9f9f9"};
`;





const Title = styled.h1`
  font-size: 20px;
  align-items: center;
  justify-content:center;
 
  font-weight: bold;
  color: ${({ theme }) => theme.text_primary || "#333"};
`;

const Card = styled.div`
  padding: 10px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  background: ${({ theme }) => theme.bg_light || "#fff"};
  max-width: 600px;
  width: 100%;
`;

const VideoWrapper = styled.div`
  position: relative;
  padding-bottom: 56.25%; /* 16:9 aspect ratio */
  height: 0;
  
  border-radius: 12px;
  margin-top: 16px;

  iframe {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }
`;

const Tutorials = () => {
  return (

    
    <Container>

       

        
            <Card>
        <Title>How to Track Workouts</Title>
      
        <VideoWrapper>
          <iframe
            src="https://www.youtube.com/embed/3esfKjVh7j8" // ✅ Correct embed URL
            title="Track Workouts Tutorial"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </VideoWrapper>

        <VideoWrapper>
          <iframe
            src="https://www.youtube.com/embed/3aH97wWNWTw" // ✅ Correct embed URL
            title="Track Workouts Tutorial"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </VideoWrapper>

        <VideoWrapper>
          <iframe
            src="https://www.youtube.com/embed/dIUniJMZ_JQ" // ✅ Correct embed URL
            title="Track Workouts Tutorial"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </VideoWrapper>
      </Card>

      <Card>
        <Title>Nutrition Basics</Title>
        
        <VideoWrapper>
          <iframe
            src="https://www.youtube.com/embed/i639p4GmnIo"
            title="Nutrition Basics Tutorial"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </VideoWrapper>

        <VideoWrapper>
          <iframe
            src="https://www.youtube.com/embed/ZuKFR3OTj3k"
            title="Nutrition Basics Tutorial"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </VideoWrapper>

        <VideoWrapper>
          <iframe
            src="https://www.youtube.com/embed/KxXK3W8c77g"
            title="Nutrition Basics Tutorial"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </VideoWrapper>
      </Card>

      
      

      
      
    </Container>
  );
};

export default Tutorials;
