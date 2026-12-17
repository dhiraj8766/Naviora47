package com.naviora;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class NavioraApplication {
    public static void main(String[] args) {
        SpringApplication.run(NavioraApplication.class, args);
    }
}
