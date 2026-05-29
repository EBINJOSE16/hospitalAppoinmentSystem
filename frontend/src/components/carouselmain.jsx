import Carousel from 'react-bootstrap/Carousel';
import { Image } from 'react-bootstrap';
import "./carousal.css"
function Carouselmain() {
  return (
    <Carousel className='carousal-edit'>
      <Carousel.Item>
        <Image src='https://media.istockphoto.com/id/2216587796/photo/mature-woman-doctor-and-tablet-for-xray-support-or-conversation-with-cardiology-checkup-in.webp?a=1&b=1&s=612x612&w=0&k=20&c=AeTOXNAOjQDTIJnUD6ALqpJBLemevYaIV9wNuVZjLF4='
         text="First slide" />
        <Carousel.Caption>
          <h3>First slide label</h3>
          <p>Nulla vitae elit libero, a pharetra augue mollis interdum.</p>
        </Carousel.Caption>
      </Carousel.Item>
      <Carousel.Item>
        <Image src='https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8aGVhbHRoY2FyZXxlbnwwfHwwfHx8MA%3D%3D'
         text="Second slide" />
        <Carousel.Caption>
          <h3>Second slide label</h3>
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
        </Carousel.Caption>
      </Carousel.Item>
      <Carousel.Item>
        <Image src='https://media.istockphoto.com/id/2234934544/photo/healthcare-insurance-and-medical-coverage-concept-white-medical-cross-health-protection.webp?a=1&b=1&s=612x612&w=0&k=20&c=kR-uutMTidRQyKKdQ05GPLJ6IO8pt3PzlN1MmmC5nLc='
        text="Third slide" />
        <Carousel.Caption>
          <h3>Third slide label</h3>
          <p>
            Praesent commodo cursus magna, vel scelerisque nisl consectetur.
          </p>
        </Carousel.Caption>
      </Carousel.Item>
    </Carousel>
  );
}

export default Carouselmain;