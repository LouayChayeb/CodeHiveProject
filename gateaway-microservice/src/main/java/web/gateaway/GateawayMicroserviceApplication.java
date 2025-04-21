package web.gateaway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class GateawayMicroserviceApplication {

    public static void main(String[] args) {
        SpringApplication.run(GateawayMicroserviceApplication.class, args);
    }

}
