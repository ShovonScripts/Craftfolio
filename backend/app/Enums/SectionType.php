<?php

namespace App\Enums;

enum SectionType: string
{
    case Hero = 'hero';
    case Showreel = 'showreel';
    case Featured = 'featured';
    case Work = 'work';
    case About = 'about';
    case Services = 'services';
    case Testimonials = 'testimonials';
    case Clients = 'clients';
    case Contact = 'contact';
}
