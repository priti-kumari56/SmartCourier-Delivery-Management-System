package com.example.demo.service;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.SignupRequest;
import com.example.demo.entity.User;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    public AuthResponse signup(SignupRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered: " + request.getEmail());
        }
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());
        if (request.getRole() != null && !request.getRole().trim().isEmpty()) {
            try {
                user.setRole(User.Role.valueOf(request.getRole().toUpperCase()));
            } catch (Exception e) {
                user.setRole(User.Role.CUSTOMER);
            }
        } else {
            user.setRole(User.Role.CUSTOMER);
        }
        userRepository.save(user);
        String createdAtStr = user.getCreatedAt() != null ? user.getCreatedAt().toString() : java.time.LocalDateTime.now().toString();
        return new AuthResponse(user.getId(), null, user.getEmail(), user.getFullName(), user.getRole().name(), createdAtStr);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        String createdAtStr = user.getCreatedAt() != null ? user.getCreatedAt().toString() : java.time.LocalDateTime.now().toString();
        return new AuthResponse(user.getId(), token, user.getEmail(), user.getFullName(), user.getRole().name(), createdAtStr);
    }

    public List<AuthResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(user -> {
                    String createdAtStr = user.getCreatedAt() != null ? user.getCreatedAt().toString() : java.time.LocalDateTime.now().toString();
                    return new AuthResponse(user.getId(), null, user.getEmail(), user.getFullName(), user.getRole().name(), createdAtStr);
                })
                .collect(Collectors.toList());
    }

    public AuthResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        String createdAtStr = user.getCreatedAt() != null ? user.getCreatedAt().toString() : java.time.LocalDateTime.now().toString();
        return new AuthResponse(user.getId(), null, user.getEmail(), user.getFullName(), user.getRole().name(), createdAtStr);
    }

    public void deleteUser(Long id) {
        userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        userRepository.deleteById(id);
    }
}
